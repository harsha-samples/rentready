import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RentReady — 183 Hamilton Street",
  description: "Rental pricing decision support for 183 Hamilton St, New Brunswick, NJ",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
