import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const PASSWORD_HASH_PREFIX = "scrypt";
const DEFAULT_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function getAuthConfig(env = process.env) {
  const enabled = env.TODO_REQUIRE_AUTH === "true";
  const passwordHash = readEnv(env, "TODO_AUTH_PASSWORD_HASH");
  const sessionSecret = readEnv(env, "TODO_SESSION_SECRET");
  return {
    enabled,
    passwordHash,
    sessionSecret,
    secureCookie: env.TODO_COOKIE_SECURE !== "false",
    isConfigured: Boolean(passwordHash && sessionSecret),
  };
}

export async function createPasswordHash(password, salt = randomBytes(16).toString("base64url")) {
  if (typeof password !== "string" || password.length < 12) {
    throw new Error("Password must contain at least 12 characters");
  }
  const derivedKey = await scryptAsync(password, salt, 64);
  return `${PASSWORD_HASH_PREFIX}$${salt}$${Buffer.from(derivedKey).toString("base64url")}`;
}

export async function verifyPassword(password, encodedHash) {
  if (typeof password !== "string" || typeof encodedHash !== "string") return false;
  const [prefix, salt, encodedKey, ...rest] = encodedHash.split("$");
  if (prefix !== PASSWORD_HASH_PREFIX || !salt || !encodedKey || rest.length) return false;

  try {
    const expected = Buffer.from(encodedKey, "base64url");
    const actual = Buffer.from(await scryptAsync(password, salt, expected.length));
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export function createSessionStore({ secret, now = () => Date.now(), ttlMs = DEFAULT_SESSION_TTL_MS }) {
  const sessions = new Map();

  function createSession() {
    const id = randomBytes(32).toString("base64url");
    const expiresAt = now() + ttlMs;
    sessions.set(id, expiresAt);
    return signSession(id, secret);
  }

  function hasSession(token) {
    const id = verifySession(token, secret);
    if (!id) return false;
    const expiresAt = sessions.get(id);
    if (!expiresAt || expiresAt <= now()) {
      sessions.delete(id);
      return false;
    }
    return true;
  }

  function removeSession(token) {
    const id = verifySession(token, secret);
    if (id) sessions.delete(id);
  }

  return { createSession, hasSession, removeSession };
}

export function readCookies(header) {
  if (typeof header !== "string" || !header.trim()) return {};
  return Object.fromEntries(header.split(";").flatMap((part) => {
    const [key, ...value] = part.trim().split("=");
    if (!key || !value.length) return [];
    try {
      return [[key, decodeURIComponent(value.join("="))]];
    } catch {
      return [];
    }
  }));
}

export function createSessionCookie(token, secureCookie) {
  return `todo_session=${encodeURIComponent(token)}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${DEFAULT_SESSION_TTL_MS / 1000}${secureCookie ? "; Secure" : ""}`;
}

export function clearSessionCookie(secureCookie) {
  return `todo_session=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0${secureCookie ? "; Secure" : ""}`;
}

export function createLoginRateLimiter({ limit = 5, windowMs = 15 * 60 * 1000, now = () => Date.now() } = {}) {
  const attempts = new Map();

  function allowed(key) {
    const record = attempts.get(key);
    if (!record || record.resetAt <= now()) {
      attempts.delete(key);
      return true;
    }
    return record.count < limit;
  }

  function recordFailure(key) {
    const previous = attempts.get(key);
    const active = previous && previous.resetAt > now() ? previous : { count: 0, resetAt: now() + windowMs };
    attempts.set(key, { ...active, count: active.count + 1 });
  }

  function clear(key) {
    attempts.delete(key);
  }

  return { allowed, recordFailure, clear };
}

function signSession(id, secret) {
  return `${id}.${createHmac("sha256", secret).update(id).digest("base64url")}`;
}

function verifySession(token, secret) {
  if (typeof token !== "string") return null;
  const [id, signature, ...rest] = token.split(".");
  if (!id || !signature || rest.length) return null;
  const expected = createHmac("sha256", secret).update(id).digest("base64url");
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);
  return expectedBuffer.length === actualBuffer.length && timingSafeEqual(expectedBuffer, actualBuffer) ? id : null;
}

function readEnv(env, key) {
  return typeof env[key] === "string" ? env[key].trim() : "";
}
