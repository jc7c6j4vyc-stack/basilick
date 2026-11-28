import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Basilick · SI for Teams",
  description: "Dashboard en vivo: una Super Intelligence lee el repo del proyecto y dice cómo va.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
