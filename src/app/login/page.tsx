"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/signin", { method: "POST", body: JSON.stringify({ email, password }) });
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      setBusy(false);
    }
  }

  return (
    <section className="hero auth-card">
      <h1>Buyer sign in</h1>
      <p className="lede">Sign in with the email you used to claim a Teachers Pay Teachers purchase.</p>
      <form className="stack" onSubmit={submit}>
        <label className="field">Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
        </label>
        <label className="field">Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p className="result-bad">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>Sign in</button>
      </form>
      <p><Link href="/claim">Claim a TPT purchase</Link> · <Link href="/signup">Create an account</Link></p>
    </section>
  );
}
