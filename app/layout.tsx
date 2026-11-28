import "./globals.css";
import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import Fondo from "@/components/Fondo";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jb", display: "swap" });

export const metadata: Metadata = {
  title: "Basilick · SI for Teams",
  description: "Dashboard en vivo: una Super Intelligence lee el repo del proyecto y dice cómo va.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${inter.variable} ${mono.variable} dark`}>
      <body className="relative min-h-screen overflow-x-hidden bg-bk-bg font-sans text-bk-text antialiased">
        <Fondo />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
