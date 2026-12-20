import {
  createBuyer,
  createBuyerSession,
  findBuyerByEmail,
  normalizeEmail,
  normalizePassword,
  readBuyerSession,
  rejectCrossSite,
  sessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { claimOrder, lookupOrder, rateLimitClaim, recordClaimFailure } from "@/lib/claim";
import { clientIp, consumeRateLimit, peekRateLimit, tooManyRequests } from "@/lib/rateLimit";
import { badRequest, json } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const ip = clientIp(request);
  const body = (await request.json().catch(() => null)) as {
    orderId?: string;
    username?: string;
    packId?: string;
    purchasedAt?: string;
    email?: string;
    password?: string;
    mode?: string;
  } | null;
  if (!body?.orderId) return badRequest("Enter your TPT order number.");

  const limited = await rateLimitClaim(ip, body.orderId);
  if (!limited.ok) return tooManyRequests(limited.retryAfter, "Too many claim attempts. Wait and try again.");

  const lookupInput = {
    orderId: body.orderId,
    username: body.username ?? "",
    packId: body.packId,
    purchasedAt: body.purchasedAt,
  };
  const lookup = await lookupOrder(lookupInput);
  if ("error" in lookup) {
    const locked = await recordClaimFailure(ip, body.orderId);
    if (!locked.ok) return tooManyRequests(locked.retryAfter, "Too many claim attempts. Wait and try again.");
    return json({ error: lookup.error }, lookup.status);
  }

  let buyer = await readBuyerSession(request);
  let setCookie: string | undefined;
  if (!buyer) {
    const email = normalizeEmail(body.email);
    const password = normalizePassword(body.password);
    if (!email || !password) return badRequest("Create an account or sign in with email and a password of at least 8 characters.");
    if (body.mode === "signin") {
      const ipLimit = await consumeRateLimit(`signin:ip:${ip}`, 10, 15);
      if (!ipLimit.ok) return tooManyRequests(ipLimit.retryAfter, "Too many sign-in attempts. Wait and try again.");
      const emailLock = await peekRateLimit(`signin:fail:${email}`, 5, 15);
      if (!emailLock.ok) return tooManyRequests(emailLock.retryAfter, "Too many sign-in attempts. Wait and try again.");
      const existing = await findBuyerByEmail(email);
      if (!existing || !(await verifyPassword(password, existing.password_hash))) {
        const fail = await consumeRateLimit(`signin:fail:${email}`, 5, 15);
        if (!fail.ok) return tooManyRequests(fail.retryAfter, "Too many sign-in attempts. Wait and try again.");
        return json({ error: "Email or password is incorrect." }, 401);
      }
      buyer = { id: existing.id, email: existing.email };
    } else {
      const ipLimit = await consumeRateLimit(`signup:ip:${ip}`, 5, 15);
      if (!ipLimit.ok) return tooManyRequests(ipLimit.retryAfter, "Too many sign-up attempts. Wait and try again.");
      const emailLimit = await consumeRateLimit(`signup:email:${email}`, 3, 15);
      if (!emailLimit.ok) return tooManyRequests(emailLimit.retryAfter, "Too many sign-up attempts. Wait and try again.");
      if (await findBuyerByEmail(email)) return json({ error: "An account with that email already exists. Sign in to add this purchase." }, 409);
      buyer = await createBuyer(email, password);
    }
    const token = await createBuyerSession(buyer.id);
    setCookie = sessionCookie(token, request);
  }

  const result = await claimOrder(buyer.id, lookupInput);
  if ("error" in result) return json({ error: result.error }, result.status);
  return json({ ...result, email: buyer.email }, 200, setCookie ? { "set-cookie": setCookie } : undefined);
}
