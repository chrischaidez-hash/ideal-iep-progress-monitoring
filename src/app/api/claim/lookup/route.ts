import { lookupOrder, rateLimitClaim } from "@/lib/claim";
import { rejectCrossSite } from "@/lib/auth";
import { badRequest, json } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!(await rateLimitClaim(`lookup:${ip}`))) return json({ error: "Too many claim attempts. Wait 15 minutes and try again." }, 429);
  const body = (await request.json().catch(() => null)) as { orderId?: string; username?: string; packId?: string } | null;
  if (!body?.orderId) return badRequest("Enter your TPT order number.");
  const result = await lookupOrder({ orderId: body.orderId, username: body.username ?? "", packId: body.packId });
  if ("error" in result) return json({ error: result.error }, result.status);
  return json(result);
}
