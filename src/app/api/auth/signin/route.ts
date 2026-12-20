import { createBuyerSession, findBuyerByEmail, normalizeEmail, normalizePassword, rejectCrossSite, sessionCookie, verifyPassword } from "@/lib/auth";
import { clientIp, consumeRateLimit, peekRateLimit, tooManyRequests } from "@/lib/rateLimit";
import { badRequest, json } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const ip = clientIp(request);
  const ipLimit = await consumeRateLimit(`signin:ip:${ip}`, 10, 15);
  if (!ipLimit.ok) return tooManyRequests(ipLimit.retryAfter, "Too many sign-in attempts. Wait and try again.");

  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
  const email = normalizeEmail(body?.email);
  const password = normalizePassword(body?.password);
  if (!email || !password) return badRequest("Enter your email and password.");

  const emailLock = await peekRateLimit(`signin:fail:${email}`, 5, 15);
  if (!emailLock.ok) return tooManyRequests(emailLock.retryAfter, "Too many sign-in attempts. Wait and try again.");

  const buyer = await findBuyerByEmail(email);
  if (!buyer || !(await verifyPassword(password, buyer.password_hash))) {
    const fail = await consumeRateLimit(`signin:fail:${email}`, 5, 15);
    if (!fail.ok) return tooManyRequests(fail.retryAfter, "Too many sign-in attempts. Wait and try again.");
    return json({ error: "Email or password is incorrect." }, 401);
  }
  const token = await createBuyerSession(buyer.id);
  return json({ email: buyer.email, role: "buyer" }, 200, { "set-cookie": sessionCookie(token, request) });
}
