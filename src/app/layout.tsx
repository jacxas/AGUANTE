import type { Metadata } from "next";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

import "./globals.css";

export const metadata: Metadata = {
  title: "Aguante — Micro-mecenazgo e impulsos en pesos argentinos",
  description:
    "Recibí impulsos y propinas de tus seguidores al instante, activá metas colectivas y retirá tus fondos directo a tu CBU, CVU o Mercado Pago. Operación 100% en Pesos Argentinos (ARS) con comisión fija del 5%.",
  keywords: [
    "aguante",
    "mecenazgo",
    "Argentina",
    "ARS",
    "Mercado Pago",
    "impulsos",
    "metas colectivas",
  ],
  openGraph: {
    title: "Aguante — La comunidad que te hace el aguante en cada proyecto",
    description:
      "Micro-aportes en pesos argentinos para creadores independientes. Comisión fija del 5% y retiros directos a tu CBU, CVU o Mercado Pago.",
    locale: "es_AR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
