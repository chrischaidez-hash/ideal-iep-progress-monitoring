import { importPurchases, importSecretConfigured, importSecretMatches, readImportSecret } from "@/lib/tptImport";
import { json } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!importSecretConfigured()) return json({ error: "TPT import is not configured." }, 503);
  if (!importSecretMatches(readImportSecret(request))) return json({ error: "Unauthorized." }, 401);
  const body = (await request.json().catch(() => null)) as { purchases?: unknown } | null;
  if (!body || !Array.isArray(body.purchases)) return json({ error: "Send a purchases array." }, 400);
  if (body.purchases.length > 2000) return json({ error: "Import at most 2000 purchases at a time." }, 400);
  const summary = await importPurchases(body.purchases);
  return json(summary);
}
