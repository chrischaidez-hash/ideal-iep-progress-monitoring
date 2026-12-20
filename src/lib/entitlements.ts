import { randomBytes } from "node:crypto";
import { catalogPackById, catalogPackByTptId, productMapRows } from "./catalog";
import { sql } from "./db";
import type { Viewer } from "./session";

let mapReady: Promise<void> | null = null;

export async function ensureProductMap(): Promise<void> {
  mapReady ??= seedProductMap().catch((error: unknown) => {
    mapReady = null;
    throw error;
  });
  await mapReady;
}

export async function entitledPackIds(viewer: Viewer): Promise<Set<string> | "all"> {
  if (viewer.role === "owner") return "all";
  if (!viewer.buyerId) return new Set();
  await ensureProductMap();
  const rows = await sql<{ pack_id: string }>(
    `select entitlements.pack_id
     from entitlements
     where entitlements.buyer_id = $1
       and exists (
         select 1
         from tpt_claims
         join tpt_purchases
           on tpt_purchases.order_id = tpt_claims.order_id
          and tpt_purchases.tpt_product_id = tpt_claims.tpt_product_id
         where tpt_claims.buyer_id = entitlements.buyer_id
           and tpt_claims.pack_id = entitlements.pack_id
           and tpt_purchases.refunded = false
       )`,
    [viewer.buyerId],
  );
  return new Set(rows.map((row) => row.pack_id));
}

export async function canAccessPack(viewer: Viewer, packId: string): Promise<boolean> {
  if (viewer.role === "owner") return true;
  const allowed = await entitledPackIds(viewer);
  return allowed !== "all" && allowed.has(packId);
}

export async function refreshBuyerEntitlements(buyerId: string): Promise<string[]> {
  await sql("delete from entitlements where buyer_id = $1", [buyerId]);
  const rows = await sql<{ pack_id: string }>(
    `select distinct tpt_claims.pack_id
     from tpt_claims
     join tpt_purchases
       on tpt_purchases.order_id = tpt_claims.order_id
      and tpt_purchases.tpt_product_id = tpt_claims.tpt_product_id
     where tpt_claims.buyer_id = $1 and tpt_purchases.refunded = false`,
    [buyerId],
  );
  for (const row of rows) {
    await sql(
      "insert into entitlements (buyer_id, pack_id) values ($1, $2) on conflict (buyer_id, pack_id) do nothing",
      [buyerId, row.pack_id],
    );
  }
  return rows.map((row) => row.pack_id);
}

export async function refreshEntitlementsForPurchase(orderId: string, tptProductId: string): Promise<void> {
  const buyers = await sql<{ buyer_id: string }>(
    "select distinct buyer_id from tpt_claims where order_id = $1 and tpt_product_id = $2",
    [orderId, tptProductId],
  );
  for (const buyer of buyers) await refreshBuyerEntitlements(buyer.buyer_id);
}

export function packIdForProduct(tptProductId: string, packId?: string): string | null {
  const mapped = catalogPackByTptId(tptProductId);
  if (mapped) return mapped.packId;
  if (packId && catalogPackById(packId)) return packId;
  return null;
}

export function newId(): string {
  return randomBytes(16).toString("hex");
}

async function seedProductMap(): Promise<void> {
  for (const row of productMapRows()) {
    await sql(
      `insert into tpt_product_map (tpt_product_id, pack_id, title, category, updated_at)
       values ($1, $2, $3, $4, now())
       on conflict (tpt_product_id) do update set pack_id = excluded.pack_id, title = excluded.title, category = excluded.category, updated_at = now()`,
      [row.tptProductId, row.packId, row.title, row.category],
    );
  }
}
