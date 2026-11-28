import "./globals.css";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

export const metadata: Metadata = {
  title: "Basilick · SI for Teams",
  description: "Dashboard en vivo: una Super Intelligence lee el repo del proyecto y dice cómo va.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${GeistSans.variable} ${GeistMono.variable} dark`}>
      <body className="bg-bk-bg font-sans text-bk-text antialiased">{children}</body>
    </html>
  );
}
