export type AuthSession = {
  authenticationRequired: boolean;
  authenticated: boolean;
};

export async function getAuthSession(): Promise<AuthSession> {
  const response = await fetch("/api/auth/session", { credentials: "same-origin" });
  if (!response.ok) throw new Error("无法确认登录状态");
  return response.json() as Promise<AuthSession>;
}

export async function loginWithPassword(password: string): Promise<void> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (response.ok) return;
  const payload = await response.json().catch(() => null) as { error?: string } | null;
  throw new Error(payload?.error || "登录失败，请稍后重试");
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
  });
}
