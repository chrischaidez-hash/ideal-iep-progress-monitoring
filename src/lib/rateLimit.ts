import { randomBytes } from "node:crypto";
import { sql } from "./db";
import { json } from "./session";

export type RateLimitResult = { ok: true } | { ok: false; retryAfter: number };

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function consumeRateLimit(bucket: string, limit: number, windowMinutes: number): Promise<RateLimitResult> {
  const cutoff = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();
  await sql("delete from rate_limit_events where created_at < $1", [new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()]);
  const rows = await sql<{ count: string; oldest: string | null }>(
    "select count(*)::text as count, min(created_at)::text as oldest from rate_limit_events where bucket = $1 and created_at > $2",
    [bucket, cutoff],
  );
  const count = Number(rows[0]?.count ?? 0);
  if (count >= limit) {
    const oldest = rows[0]?.oldest ? new Date(rows[0].oldest).getTime() : Date.now();
    const retryAfter = Math.max(1, Math.ceil((oldest + windowMinutes * 60 * 1000 - Date.now()) / 1000));
    return { ok: false, retryAfter };
  }
  await sql("insert into rate_limit_events (id, bucket) values ($1, $2)", [randomBytes(16).toString("hex"), bucket]);
  return { ok: true };
}

export async function peekRateLimit(bucket: string, limit: number, windowMinutes: number): Promise<RateLimitResult> {
  const cutoff = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();
  const rows = await sql<{ count: string; oldest: string | null }>(
    "select count(*)::text as count, min(created_at)::text as oldest from rate_limit_events where bucket = $1 and created_at > $2",
    [bucket, cutoff],
  );
  const count = Number(rows[0]?.count ?? 0);
  if (count >= limit) {
    const oldest = rows[0]?.oldest ? new Date(rows[0].oldest).getTime() : Date.now();
    const retryAfter = Math.max(1, Math.ceil((oldest + windowMinutes * 60 * 1000 - Date.now()) / 1000));
    return { ok: false, retryAfter };
  }
  return { ok: true };
}

export function tooManyRequests(retryAfter: number, message = "Too many attempts. Wait and try again."): Response {
  return json({ error: message }, 429, { "retry-after": String(retryAfter) });
}

export async function limitOrReject(
  checks: Array<{ bucket: string; limit: number; windowMinutes: number }>,
  message?: string,
): Promise<Response | null> {
  for (const check of checks) {
    const result = await consumeRateLimit(check.bucket, check.limit, check.windowMinutes);
    if (!result.ok) return tooManyRequests(result.retryAfter, message);
  }
  return null;
}
