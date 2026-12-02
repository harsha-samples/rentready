import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RentReady — Rental Pricing Decision Support",
  description: "Rental pricing decision support for independent landlords",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <div style={{ flex: 1 }}>{children}</div>
        <footer style={{
          background: "var(--color-navy)",
          color: "rgba(255,255,255,0.35)",
          fontSize: "11px",
          letterSpacing: "0.06em",
          textAlign: "center",
          padding: "10px var(--space-6)",
          borderTop: "1px solid rgba(255,255,255,0.07)",
          fontFamily: "var(--font-body)",
        }}>
          © 2026 Harsha Rajendra. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
