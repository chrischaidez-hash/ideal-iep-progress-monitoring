import { clearBuyerSession, clearSessionCookie, rejectCrossSite } from "@/lib/auth";
import { json } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  await clearBuyerSession(request);
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie(request) });
}
