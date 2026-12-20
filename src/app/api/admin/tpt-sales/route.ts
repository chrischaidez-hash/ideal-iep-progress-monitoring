import { sql } from "@/lib/db";
import { ensureProductMap } from "@/lib/entitlements";
import { json, requireOwner } from "@/lib/session";
import { importPurchases, parseSalesCsv } from "@/lib/tptImport";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  await ensureProductMap();
  const [purchases, entitlements, buyers] = await Promise.all([
    sql("select order_id, tpt_product_id, pack_id, buyer_username, quantity, purchased_at, refunded, claimed_count, updated_at from tpt_purchases order by updated_at desc limit 500"),
    sql(`select buyer_accounts.email, entitlements.pack_id, entitlements.granted_at
         from entitlements join buyer_accounts on buyer_accounts.id = entitlements.buyer_id
         order by entitlements.granted_at desc limit 500`),
    sql("select id, email, created_at from buyer_accounts order by created_at desc limit 500"),
  ]);
  return json({ purchases, entitlements, buyers });
}

export async function POST(request: Request) {
  const owner = await requireOwner(request);
  if (owner instanceof Response) return owner;
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("text/csv") || contentType.includes("application/vnd.ms-excel")) {
    const text = await request.text();
    const summary = await importPurchases(parseSalesCsv(text));
    return json(summary);
  }
  const body = (await request.json().catch(() => null)) as { csv?: string; purchases?: unknown } | null;
  if (typeof body?.csv === "string") return json(await importPurchases(parseSalesCsv(body.csv)));
  if (Array.isArray(body?.purchases)) return json(await importPurchases(body.purchases));
  return json({ error: "Upload a TPT sales CSV or send purchases." }, 400);
}
