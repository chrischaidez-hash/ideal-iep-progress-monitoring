import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { sql } from "./db";

function scrypt(password: string, salt: Buffer, keylen: number, options: { N: number; r: number; p: number }): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCb(password, salt, keylen, options, (error, derived) => {
      if (error) reject(error);
      else resolve(derived);
    });
  });
}
const COOKIE = "ideal_buyer_session";
const SESSION_DAYS = 14;
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 32;

export type BuyerAccount = {
  id: string;
  email: string;
};

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return null;
  return email;
}

export function normalizePassword(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (value.length < 8 || value.length > 200) return null;
  return value;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = (await scrypt(password, salt, KEY_LEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P })) as Buffer;
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const salt = Buffer.from(parts[4], "base64");
  const expected = Buffer.from(parts[5], "base64");
  const actual = (await scrypt(password, salt, expected.length, { N: n, r, p })) as Buffer;
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export async function createBuyer(email: string, password: string): Promise<BuyerAccount> {
  const id = randomBytes(16).toString("hex");
  const passwordHash = await hashPassword(password);
  await sql("insert into buyer_accounts (id, email, password_hash) values ($1, $2, $3)", [id, email, passwordHash]);
  return { id, email };
}

export async function findBuyerByEmail(email: string): Promise<(BuyerAccount & { password_hash: string }) | null> {
  const rows = await sql<BuyerAccount & { password_hash: string }>(
    "select id, email, password_hash from buyer_accounts where lower(email) = $1",
    [email],
  );
  return rows[0] ?? null;
}

export async function findBuyerById(id: string): Promise<BuyerAccount | null> {
  const rows = await sql<BuyerAccount>("select id, email from buyer_accounts where id = $1", [id]);
  return rows[0] ?? null;
}

export async function createBuyerSession(buyerId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = await hashToken(token);
  const id = randomBytes(16).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86400 * 1000).toISOString();
  await sql(
    "insert into buyer_sessions (id, buyer_id, token_hash, expires_at) values ($1, $2, $3, $4)",
    [id, buyerId, tokenHash, expires],
  );
  return token;
}

export async function readBuyerSession(request: Request): Promise<BuyerAccount | null> {
  const token = readCookie(request, COOKIE);
  if (!token) return null;
  const tokenHash = await hashToken(token);
  const rows = await sql<BuyerAccount>(
    `select buyer_accounts.id, buyer_accounts.email
     from buyer_sessions
     join buyer_accounts on buyer_accounts.id = buyer_sessions.buyer_id
     where buyer_sessions.token_hash = $1 and buyer_sessions.expires_at > now()`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

export async function clearBuyerSession(request: Request): Promise<void> {
  const token = readCookie(request, COOKIE);
  if (!token) return;
  const tokenHash = await hashToken(token);
  await sql("delete from buyer_sessions where token_hash = $1", [tokenHash]);
}

export function sessionCookie(token: string, request: Request): string {
  const secure = isSecureRequest(request) ? "; Secure" : "";
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`;
}

export function clearSessionCookie(request: Request): string {
  const secure = isSecureRequest(request) ? "; Secure" : "";
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export function buyerOwnerKey(buyerId: string): string {
  return `buyer:${buyerId}`;
}

export function rejectCrossSite(request: Request): Response | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return null;
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) return Response.json({ error: "Cross-site request blocked." }, { status: 403 });
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") {
    return Response.json({ error: "Cross-site request blocked." }, { status: 403 });
  }
  return null;
}

async function hashToken(token: string): Promise<string> {
  const secret = await sessionSecret();
  return createHmac("sha256", secret).update(token).digest("hex");
}

async function sessionSecret(): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_runtime_secrets where name = $1", ["buyer_session"]);
  if (existing[0]?.value) return existing[0].value;
  const value = randomBytes(32).toString("hex");
  await sql(
    "insert into app_runtime_secrets (name, value) values ($1, $2) on conflict (name) do nothing",
    ["buyer_session", value],
  );
  const stored = await sql<{ value: string }>("select value from app_runtime_secrets where name = $1", ["buyer_session"]);
  return stored[0]?.value || value;
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=") || null;
  }
  return null;
}

function isSecureRequest(request: Request): boolean {
  if ((process.env.CURSOR_APP_ID ?? "").trim()) return true;
  const proto = request.headers.get("x-forwarded-proto");
  return proto === "https";
}
