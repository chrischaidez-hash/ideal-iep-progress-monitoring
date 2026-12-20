import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "IDEAL Academy Academic and Behavior IEP Tracking",
  description: "Academic IEP goals, behavior data, baseline collection, and progress graphs for K12 Special Education Services.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
