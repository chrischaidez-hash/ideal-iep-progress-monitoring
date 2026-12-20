"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type SalesPayload = {
  purchases: Array<Record<string, unknown>>;
  entitlements: Array<Record<string, unknown>>;
  buyers: Array<Record<string, unknown>>;
};

export default function TptAdminPage() {
  const [data, setData] = useState<SalesPayload | null>(null);
  const [csv, setCsv] = useState("");
  const [orderId, setOrderId] = useState("");
  const [productId, setProductId] = useState("");
  const [packId, setPackId] = useState("");
  const [username, setUsername] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    const payload = await api<SalesPayload>("/api/admin/tpt-sales");
    setData(payload);
  }

  useEffect(() => {
    refresh().catch((err: Error) => setError(err.message));
  }, []);

  async function uploadCsv(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const summary = await api<{ imported: number; updated: number; refunded: number; skipped: number }>("/api/admin/tpt-sales", {
        method: "POST",
        body: JSON.stringify({ csv }),
      });
      setMessage(`Imported ${summary.imported}, updated ${summary.updated}, refunded ${summary.refunded}, skipped ${summary.skipped}.`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not import the CSV.");
    }
  }

  async function addManual(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const summary = await api<{ imported: number; updated: number; refunded: number; skipped: number }>("/api/admin/tpt-sales", {
        method: "POST",
        body: JSON.stringify({
          purchases: [{
            order_id: orderId,
            tpt_product_id: productId,
            pack_id: packId,
            buyer_username: username,
            quantity: Number(quantity) || 1,
            purchased_at: new Date().toISOString().slice(0, 10),
            refunded: false,
          }],
        }),
      });
      setMessage(`Imported ${summary.imported}, updated ${summary.updated}, refunded ${summary.refunded}, skipped ${summary.skipped}.`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that order.");
    }
  }

  return (
    <div>
      <section className="hero">
        <h1>TPT Sales Admin</h1>
        <p className="lede">Upload a Teachers Pay Teachers Sales Details CSV, add an order by hand, and review buyer entitlements. This panel is for the store owner and team.</p>
      </section>
      {error && <p className="result-bad">{error}</p>}
      {message && <p className="result-ok">{message}</p>}

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Upload sales CSV</h2>
        <form className="stack" onSubmit={uploadCsv}>
          <label className="field">CSV text
            <textarea value={csv} onChange={(event) => setCsv(event.target.value)} placeholder="order_id,tpt_product_id,pack_id,buyer_username,quantity,purchased_at,refunded" />
          </label>
          <label className="field">Or choose a file
            <input type="file" accept=".csv,text/csv" onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              file.text().then(setCsv).catch(() => setError("Could not read that file."));
            }} />
          </label>
          <button className="btn" type="submit">Import CSV</button>
        </form>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Add or inspect an order</h2>
        <form className="filters" onSubmit={addManual}>
          <label className="field">Order number<input value={orderId} onChange={(event) => setOrderId(event.target.value)} required /></label>
          <label className="field">TPT product id<input value={productId} onChange={(event) => setProductId(event.target.value)} required /></label>
          <label className="field">Pack id<input value={packId} onChange={(event) => setPackId(event.target.value)} placeholder="PM-01" /></label>
          <label className="field">Buyer username<input value={username} onChange={(event) => setUsername(event.target.value)} /></label>
          <label className="field">Quantity<input value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
          <button className="btn" type="submit">Save order</button>
        </form>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Imported orders</h2>
        <table className="data">
          <thead><tr><th>Order</th><th>Product</th><th>Pack</th><th>Buyer</th><th>Qty</th><th>Claimed</th><th>Refunded</th></tr></thead>
          <tbody>
            {(data?.purchases ?? []).map((row) => (
              <tr key={`${row.order_id}-${row.tpt_product_id}`}>
                <td>{String(row.order_id)}</td>
                <td>{String(row.tpt_product_id)}</td>
                <td>{String(row.pack_id)}</td>
                <td>{String(row.buyer_username || "guest")}</td>
                <td>{String(row.quantity)}</td>
                <td>{String(row.claimed_count)}</td>
                <td>{row.refunded ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Buyer entitlements</h2>
        <table className="data">
          <thead><tr><th>Email</th><th>Pack</th><th>Granted</th></tr></thead>
          <tbody>
            {(data?.entitlements ?? []).map((row, index) => (
              <tr key={`${row.email}-${row.pack_id}-${index}`}>
                <td>{String(row.email)}</td>
                <td>{String(row.pack_id)}</td>
                <td>{String(row.granted_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
