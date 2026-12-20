import { createBuyerSession, findBuyerByEmail, normalizeEmail, normalizePassword, rejectCrossSite, sessionCookie, verifyPassword } from "@/lib/auth";
import { badRequest, json } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
  const email = normalizeEmail(body?.email);
  const password = normalizePassword(body?.password);
  if (!email || !password) return badRequest("Enter your email and password.");
  const buyer = await findBuyerByEmail(email);
  if (!buyer || !(await verifyPassword(password, buyer.password_hash))) {
    return json({ error: "Email or password is incorrect." }, 401);
  }
  const token = await createBuyerSession(buyer.id);
  return json({ email: buyer.email, role: "buyer" }, 200, { "set-cookie": sessionCookie(token, request) });
}
