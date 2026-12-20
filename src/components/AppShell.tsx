"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/", label: "Academic Goals / Probes" },
  { href: "/behavior", label: "Behavior Tracker" },
  { href: "/students", label: "Students" },
  { href: "/reports", label: "Reports" },
];

type Me = {
  authenticated: boolean;
  name: string;
  role: "owner" | "buyer" | null;
  simulated: boolean;
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    api<Me>("/api/me")
      .then(setMe)
      .catch(() => setMe({ authenticated: false, name: "", role: null, simulated: false }));
  }, [pathname]);

  async function signOut() {
    await api("/api/auth/signout", { method: "POST" }).catch(() => undefined);
    setMe({ authenticated: false, name: "", role: null, simulated: false });
    router.push("/");
  }

  const publicPage = pathname === "/login" || pathname === "/signup" || pathname === "/claim" || pathname === "/";
  const viewer = me?.authenticated ? (me.simulated ? `${me.name} (local preview)` : me.name) : "";

  return (
    <div className="shell">
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar no-print">
        <Link className="brand" href="/">
          <img src="/ideal-academy-logo.svg" alt="IDEAL Academy logo" />
          <span>
            <strong>IDEAL Academy</strong>
            <span>K12 Special Education Services</span>
          </span>
        </Link>
        <nav className="nav" aria-label="Primary">
          {me?.authenticated && LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={isActive(pathname, link.href) ? "active" : ""}>
              {link.label}
            </Link>
          ))}
          {me?.role === "owner" && (
            <Link href="/admin/tpt" className={pathname.startsWith("/admin") ? "active" : ""}>TPT Sales</Link>
          )}
          {!me?.authenticated && (
            <>
              <Link href="/claim" className={pathname === "/claim" ? "active" : ""}>Claim TPT purchase</Link>
              <Link href="/login" className={pathname === "/login" ? "active" : ""}>Buyer sign in</Link>
            </>
          )}
        </nav>
        <div className="viewer">
          {viewer}
          {me?.role === "buyer" && (
            <button className="btn secondary signout" type="button" onClick={() => signOut()}>Sign out</button>
          )}
        </div>
      </header>
      <main id="main" className="page">{publicPage || me?.authenticated !== false ? children : children}</main>
      <footer className="footer">© 2026 K12 Special Education Services · IDEAL Academy Academic and Behavior IEP Tracking</footer>
    </div>
  );
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/packs") || pathname.startsWith("/assess") || pathname.startsWith("/progress") || pathname.startsWith("/attempts") || pathname.startsWith("/builder");
  }
  if (href === "/reports") return pathname.startsWith("/reports");
  if (href === "/behavior") return pathname.startsWith("/behavior");
  if (href === "/students") return pathname.startsWith("/students");
  return pathname === href;
}
