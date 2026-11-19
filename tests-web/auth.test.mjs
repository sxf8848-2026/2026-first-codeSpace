import assert from "node:assert/strict";
import test from "node:test";
import {
  clearSessionCookie,
  createLoginRateLimiter,
  createPasswordHash,
  createSessionCookie,
  createSessionStore,
  readCookies,
  verifyPassword,
} from "../server/auth.mjs";

test("hashes and verifies a private account password", async () => {
  const hash = await createPasswordHash("long-private-password");
  assert.equal(await verifyPassword("long-private-password", hash), true);
  assert.equal(await verifyPassword("incorrect-password", hash), false);
});

test("keeps signed sessions private and expires them", () => {
  let now = 100;
  const sessions = createSessionStore({ secret: "session-secret", now: () => now, ttlMs: 50 });
  const token = sessions.createSession();
  assert.equal(sessions.hasSession(token), true);
  assert.equal(sessions.hasSession(`${token}x`), false);
  now = 151;
  assert.equal(sessions.hasSession(token), false);
});

test("parses and creates secure session cookies", () => {
  assert.deepEqual(readCookies("theme=dark; todo_session=signed%2Evalue"), { theme: "dark", todo_session: "signed.value" });
  assert.match(createSessionCookie("signed.value", true), /HttpOnly; SameSite=Strict;.*Secure/);
  assert.match(clearSessionCookie(false), /Max-Age=0/);
});

test("limits repeated failed login attempts", () => {
  let now = 0;
  const limiter = createLoginRateLimiter({ limit: 2, windowMs: 10, now: () => now });
  assert.equal(limiter.allowed("127.0.0.1"), true);
  limiter.recordFailure("127.0.0.1");
  limiter.recordFailure("127.0.0.1");
  assert.equal(limiter.allowed("127.0.0.1"), false);
  now = 11;
  assert.equal(limiter.allowed("127.0.0.1"), true);
});
