"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

type LookupItem = {
  packId: string;
  tptProductId: string;
  title: string;
  refunded: boolean;
  seatsLeft: number;
  guestCheckout: boolean;
};

export default function ClaimPage() {
  const router = useRouter();
  const [orderId, setOrderId] = useState("");
  const [username, setUsername] = useState("");
  const [packId, setPackId] = useState("");
  const [purchasedAt, setPurchasedAt] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [items, setItems] = useState<LookupItem[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function lookup(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api<{ items: LookupItem[] }>("/api/claim/lookup", {
        method: "POST",
        body: JSON.stringify({ orderId, username, packId: packId || undefined, purchasedAt: purchasedAt || undefined }),
      });
      setItems(data.items);
    } catch (err) {
      setItems([]);
      setError(err instanceof Error ? err.message : "Could not look up that order.");
    } finally {
      setBusy(false);
    }
  }

  async function claim(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/claim", {
        method: "POST",
        body: JSON.stringify({ orderId, username, packId: packId || undefined, purchasedAt: purchasedAt || undefined, email, password, mode }),
      });
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not claim that purchase.");
      setBusy(false);
    }
  }

  return (
    <section className="hero auth-card">
      <h1>Claim your TPT purchase</h1>
      <p className="lede">Enter the Teachers Pay Teachers order number and username from your receipt. Guest checkouts need the order number, the exact purchased product, and the purchase date.</p>
      <form className="stack" onSubmit={lookup}>
        <label className="field">TPT order number
          <input value={orderId} onChange={(event) => setOrderId(event.target.value)} required />
        </label>
        <label className="field">TPT username
          <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Leave blank for a guest checkout" />
        </label>
        <label className="field">Purchased item, if this was a guest checkout
          <input value={packId} onChange={(event) => setPackId(event.target.value)} placeholder="PM-01 or FS-18821932" />
        </label>
        <label className="field">Purchase date, if this was a guest checkout
          <input type="date" value={purchasedAt} onChange={(event) => setPurchasedAt(event.target.value)} />
        </label>
        <button className="btn secondary" type="submit" disabled={busy}>Find purchase</button>
      </form>

      {items.length > 0 && (
        <div className="panel" style={{ marginTop: 16 }}>
          <h2>Items on this order</h2>
          <ul>
            {items.map((item) => (
              <li key={item.tptProductId}>
                {item.packId}: {item.title} {item.refunded ? "(refunded)" : `· ${item.seatsLeft} seat${item.seatsLeft === 1 ? "" : "s"} left`}
              </li>
            ))}
          </ul>
          <form className="stack" onSubmit={claim}>
            <div className="tabs">
              <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Create account</button>
              <button type="button" className={mode === "signin" ? "active" : ""} onClick={() => setMode("signin")}>Sign in</button>
            </div>
            <label className="field">Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label className="field">Password
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
            </label>
            <button className="btn" type="submit" disabled={busy}>Unlock purchased items</button>
          </form>
        </div>
      )}
      {error && <p className="result-bad">{error}</p>}
      <p><Link href="/login">Buyer sign in</Link> · <Link href="/">Back to IDEAL Academy</Link></p>
    </section>
  );
}
