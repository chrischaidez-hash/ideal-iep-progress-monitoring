import { catalogPackById } from "./catalog";
import { sql } from "./db";
import { ensureProductMap, newId, refreshBuyerEntitlements } from "./entitlements";

export type ClaimLookup = {
  orderId: string;
  username: string;
  packId?: string;
};

export async function rateLimitClaim(key: string): Promise<boolean> {
  await sql("delete from claim_attempts where attempted_at < now() - interval '15 minutes'");
  const rows = await sql<{ count: string }>(
    "select count(*)::text as count from claim_attempts where attempt_key = $1 and attempted_at > now() - interval '15 minutes'",
    [key],
  );
  if (Number(rows[0]?.count ?? 0) >= 8) return false;
  await sql("insert into claim_attempts (id, attempt_key) values ($1, $2)", [newId(), key]);
  return true;
}

export async function lookupOrder(input: ClaimLookup) {
  await ensureProductMap();
  const orderId = input.orderId.trim();
  const username = input.username.trim().toLowerCase();
  if (!orderId) return { error: "Enter your TPT order number.", status: 400 as const };
  const purchases = await sql<{
    order_id: string;
    tpt_product_id: string;
    pack_id: string;
    buyer_username: string;
    quantity: number;
    claimed_count: number;
    refunded: boolean;
    title: string;
  }>(
    `select tpt_purchases.order_id, tpt_purchases.tpt_product_id, tpt_purchases.pack_id, tpt_purchases.buyer_username,
            tpt_purchases.quantity, tpt_purchases.claimed_count, tpt_purchases.refunded, coalesce(tpt_product_map.title, tpt_purchases.pack_id) as title
     from tpt_purchases
     left join tpt_product_map on tpt_product_map.tpt_product_id = tpt_purchases.tpt_product_id
     where tpt_purchases.order_id = $1`,
    [orderId],
  );
  if (purchases.length === 0) return { error: "No imported order matches that order number.", status: 404 as const };

  const matched = purchases.filter((row) => purchaseMatches(row, username, input.packId));
  if (matched.length === 0) {
    return { error: "That order number and TPT username do not match an imported purchase.", status: 404 as const };
  }
  return {
    orderId,
    items: matched.map((row) => ({
      packId: row.pack_id,
      tptProductId: row.tpt_product_id,
      title: row.title,
      refunded: row.refunded,
      seatsLeft: Math.max(0, Number(row.quantity) - Number(row.claimed_count)),
      guestCheckout: !row.buyer_username,
    })),
  };
}

export async function claimOrder(buyerId: string, input: ClaimLookup) {
  const lookup = await lookupOrder(input);
  if ("error" in lookup) return lookup;
  const claimed: string[] = [];
  for (const item of lookup.items) {
    if (item.refunded) continue;
    const existing = await sql<{ id: string }>(
      "select id from tpt_claims where buyer_id = $1 and order_id = $2 and tpt_product_id = $3",
      [buyerId, lookup.orderId, item.tptProductId],
    );
    if (existing[0]) {
      claimed.push(item.packId);
      continue;
    }
    const purchase = await sql<{ quantity: number; claimed_count: number; refunded: boolean }>(
      "select quantity, claimed_count, refunded from tpt_purchases where order_id = $1 and tpt_product_id = $2",
      [lookup.orderId, item.tptProductId],
    );
    const row = purchase[0];
    if (!row || row.refunded) continue;
    if (Number(row.claimed_count) >= Number(row.quantity)) {
      return { error: "Every license seat on that order has already been claimed.", status: 409 as const };
    }
    await sql(
      "insert into tpt_claims (id, buyer_id, order_id, tpt_product_id, pack_id) values ($1, $2, $3, $4, $5)",
      [newId(), buyerId, lookup.orderId, item.tptProductId, item.packId],
    );
    await sql(
      "update tpt_purchases set claimed_count = claimed_count + 1, updated_at = now() where order_id = $1 and tpt_product_id = $2",
      [lookup.orderId, item.tptProductId],
    );
    claimed.push(item.packId);
  }
  const packIds = await refreshBuyerEntitlements(buyerId);
  if (claimed.length === 0) return { error: "That order has no active items to claim.", status: 409 as const };
  return { claimed, packIds, titles: claimed.map((packId) => catalogPackById(packId)?.shortTitle || packId) };
}

function purchaseMatches(
  row: { buyer_username: string; pack_id: string; tpt_product_id: string },
  username: string,
  packId?: string,
): boolean {
  const stored = row.buyer_username.trim().toLowerCase();
  if (stored) return Boolean(username) && stored === username;
  if (!packId) return true;
  return row.pack_id === packId || row.tpt_product_id === packId;
}
