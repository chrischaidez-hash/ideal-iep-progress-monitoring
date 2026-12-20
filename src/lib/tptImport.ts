import { timingSafeEqual } from "node:crypto";
import { catalogPackById } from "./catalog";
import { sql } from "./db";
import { ensureProductMap, newId, packIdForProduct, refreshEntitlementsForPurchase } from "./entitlements";

export type PurchaseInput = {
  order_id?: unknown;
  tpt_product_id?: unknown;
  pack_id?: unknown;
  buyer_username?: unknown;
  quantity?: unknown;
  purchased_at?: unknown;
  refunded?: unknown;
};

export type ImportSummary = {
  imported: number;
  updated: number;
  refunded: number;
  skipped: number;
};

export function readImportSecret(request: Request): string {
  const header = request.headers.get("authorization") ?? "";
  if (header.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  return (request.headers.get("x-tpt-import-secret") ?? "").trim();
}

export function importSecretConfigured(): boolean {
  return (process.env.TPT_IMPORT_SECRET ?? "").trim() !== "";
}

export function importSecretMatches(provided: string): boolean {
  const expected = (process.env.TPT_IMPORT_SECRET ?? "").trim();
  if (!expected || !provided) return false;
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function importPurchases(rows: PurchaseInput[]): Promise<ImportSummary> {
  await ensureProductMap();
  const summary: ImportSummary = { imported: 0, updated: 0, refunded: 0, skipped: 0 };
  for (const row of rows) {
    const result = await importOne(row);
    summary[result] += 1;
  }
  return summary;
}

export function parseSalesCsv(text: string): PurchaseInput[] {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const headers = splitCsvLine(lines[0]).map((header) => header.trim().toLowerCase());
  const index = (names: string[]) => headers.findIndex((header) => names.includes(header));
  const orderIdx = index(["order_id", "order #", "order number", "order", "order id"]);
  const productIdx = index(["tpt_product_id", "product id", "product_id", "item id", "resource id"]);
  const packIdx = index(["pack_id", "pack id"]);
  const buyerIdx = index(["buyer_username", "buyer", "username", "buyer username", "purchaser"]);
  const qtyIdx = index(["quantity", "qty", "licenses"]);
  const dateIdx = index(["purchased_at", "date", "purchase date", "order date"]);
  const refundIdx = index(["refunded", "refund", "status"]);
  const rows: PurchaseInput[] = [];
  for (const line of lines.slice(1)) {
    const cols = splitCsvLine(line);
    const status = refundIdx >= 0 ? String(cols[refundIdx] ?? "").toLowerCase() : "";
    rows.push({
      order_id: orderIdx >= 0 ? cols[orderIdx] : "",
      tpt_product_id: productIdx >= 0 ? cols[productIdx] : "",
      pack_id: packIdx >= 0 ? cols[packIdx] : "",
      buyer_username: buyerIdx >= 0 ? cols[buyerIdx] : "",
      quantity: qtyIdx >= 0 ? cols[qtyIdx] : 1,
      purchased_at: dateIdx >= 0 ? cols[dateIdx] : "",
      refunded: status === "true" || status === "refunded" || status === "yes" || status === "1",
    });
  }
  return rows;
}

async function importOne(row: PurchaseInput): Promise<keyof ImportSummary> {
  const orderId = cleanId(row.order_id);
  const productId = cleanId(row.tpt_product_id);
  const packId = packIdForProduct(productId, cleanId(row.pack_id) || undefined);
  if (!orderId || !productId || !packId || !catalogPackById(packId)) return "skipped";
  const username = typeof row.buyer_username === "string" ? row.buyer_username.trim() : "";
  const quantity = Math.max(1, Math.min(500, Number(row.quantity) || 1));
  const purchasedAt = cleanDate(row.purchased_at);
  const refunded = row.refunded === true || row.refunded === "true" || row.refunded === 1;
  const existing = await sql<{
    pack_id: string;
    buyer_username: string;
    quantity: number;
    refunded: boolean;
  }>("select pack_id, buyer_username, quantity, refunded from tpt_purchases where order_id = $1 and tpt_product_id = $2", [
    orderId,
    productId,
  ]);

  if (!existing[0]) {
    await sql(
      `insert into tpt_purchases (order_id, tpt_product_id, pack_id, buyer_username, quantity, purchased_at, refunded, claimed_count)
       values ($1, $2, $3, $4, $5, $6, $7, 0)`,
      [orderId, productId, packId, username, quantity, purchasedAt, refunded],
    );
    if (refunded) {
      await refreshEntitlementsForPurchase(orderId, productId);
      return "refunded";
    }
    return "imported";
  }

  const current = existing[0];
  const same =
    current.pack_id === packId &&
    current.buyer_username === username &&
    Number(current.quantity) === quantity &&
    Boolean(current.refunded) === refunded;
  if (same) return "skipped";

  await sql(
    `update tpt_purchases
     set pack_id = $3, buyer_username = $4, quantity = $5, purchased_at = coalesce($6, purchased_at), refunded = $7, updated_at = now()
     where order_id = $1 and tpt_product_id = $2`,
    [orderId, productId, packId, username, quantity, purchasedAt, refunded],
  );
  if (refunded && !current.refunded) {
    await refreshEntitlementsForPurchase(orderId, productId);
    return "refunded";
  }
  if (!refunded && current.refunded) await refreshEntitlementsForPurchase(orderId, productId);
  return "updated";
}

function cleanId(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) return String(Math.trunc(value));
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 80);
}

function cleanDate(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const raw = value.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else current += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      out.push(current);
      current = "";
    } else current += char;
  }
  out.push(current);
  return out;
}

export { newId };
