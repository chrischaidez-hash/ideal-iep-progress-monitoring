"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

export default function SignupPage() {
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
      await api("/api/auth/signup", { method: "POST", body: JSON.stringify({ email, password }) });
      router.push("/claim");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account.");
      setBusy(false);
    }
  }

  return (
    <section className="hero auth-card">
      <h1>Create a buyer account</h1>
      <p className="lede">Use an email and password. After you sign up, claim the TPT order for the exact items you purchased.</p>
      <form className="stack" onSubmit={submit}>
        <label className="field">Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
        </label>
        <label className="field">Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} required />
        </label>
        {error && <p className="result-bad">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>Create account</button>
      </form>
      <p><Link href="/claim">Claim a TPT purchase</Link> · <Link href="/login">Already have an account?</Link></p>
    </section>
  );
}
