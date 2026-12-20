import { createBuyer, createBuyerSession, findBuyerByEmail, normalizeEmail, normalizePassword, sessionCookie } from "@/lib/auth";
import { rejectCrossSite } from "@/lib/auth";
import { clientIp, consumeRateLimit, tooManyRequests } from "@/lib/rateLimit";
import { badRequest, json } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const ip = clientIp(request);
  const ipLimit = await consumeRateLimit(`signup:ip:${ip}`, 5, 15);
  if (!ipLimit.ok) return tooManyRequests(ipLimit.retryAfter, "Too many sign-up attempts. Wait and try again.");

  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
  const email = normalizeEmail(body?.email);
  const password = normalizePassword(body?.password);
  if (!email || !password) return badRequest("Enter a valid email and a password of at least 8 characters.");

  const emailLimit = await consumeRateLimit(`signup:email:${email}`, 3, 15);
  if (!emailLimit.ok) return tooManyRequests(emailLimit.retryAfter, "Too many sign-up attempts. Wait and try again.");

  if (await findBuyerByEmail(email)) return json({ error: "An account with that email already exists. Sign in instead." }, 409);
  const buyer = await createBuyer(email, password);
  const token = await createBuyerSession(buyer.id);
  return json({ email: buyer.email, role: "buyer" }, 201, { "set-cookie": sessionCookie(token, request) });
}
