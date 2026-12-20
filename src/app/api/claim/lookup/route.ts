import { lookupOrder, rateLimitClaim, recordClaimFailure } from "@/lib/claim";
import { rejectCrossSite } from "@/lib/auth";
import { clientIp, tooManyRequests } from "@/lib/rateLimit";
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
  } | null;
  if (!body?.orderId) return badRequest("Enter your TPT order number.");
  const limited = await rateLimitClaim(ip, body.orderId);
  if (!limited.ok) return tooManyRequests(limited.retryAfter, "Too many claim attempts. Wait and try again.");
  const result = await lookupOrder({
    orderId: body.orderId,
    username: body.username ?? "",
    packId: body.packId,
    purchasedAt: body.purchasedAt,
  });
  if ("error" in result) {
    const locked = await recordClaimFailure(ip, body.orderId);
    if (!locked.ok) return tooManyRequests(locked.retryAfter, "Too many claim attempts. Wait and try again.");
    return json({ error: result.error }, result.status);
  }
  return json(result);
}
