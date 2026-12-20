"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/", label: "Academic Goals / Probes" },
  { href: "/behavior", label: "Behavior Tracker" },
  { href: "/students", label: "Students" },
  { href: "/reports", label: "Reports" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [viewer, setViewer] = useState<string>("");

  useEffect(() => {
    api<{ name: string; simulated: boolean }>("/api/me")
      .then((data) => setViewer(data.simulated ? `${data.name} (local preview)` : data.name))
      .catch(() => setViewer(""));
  }, []);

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
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={isActive(pathname, link.href) ? "active" : ""}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="viewer">{viewer}</div>
      </header>
      <main id="main" className="page">{children}</main>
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
