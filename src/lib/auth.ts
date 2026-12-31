import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { SITE } from "./config";
import { get, run } from "./db";

const COOKIE = "commey_session";
const MAX_AGE = 60 * 60 * 24 * 30;

export type User = { id: string; email: string; name: string; phone: string | null; role: "customer" | "admin" };

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  run("DELETE FROM sessions WHERE expires_at < ?", Date.now());
  run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", hash(token), userId, Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: MAX_AGE,
    // Secure whenever the live site is https; plain http is only for local development.
    secure: SITE.url.startsWith("https://"),
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) run("DELETE FROM sessions WHERE token_hash = ?", hash(token));
  jar.delete(COOKIE);
}

export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return get<User>(
    `SELECT u.id, u.email, u.name, u.phone, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`, hash(token), Date.now(),
  ) ?? null;
});

/** Call at the top of every admin page and every admin action. */
export async function requireAdmin(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/account?next=/admin");
  if (user.role !== "admin") redirect("/account");
  return user;
}

export const newId = () => randomUUID();

/** Best-effort client address. Only as trustworthy as the proxy in front of the app. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/** Returns false once `key` has been used more than `limit` times within the window. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  run("DELETE FROM rate_limits WHERE reset_at < ?", now);
  const row = get<{ count: number }>(
    `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)
     ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count`, key, now + windowMs);
  return row!.count <= limit;
}
