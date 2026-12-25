"use client";

import Link from "next/link";

const features = [
  { emoji: "⚡", label: "Registro en 1 minuto" },
  { emoji: "💳", label: "Mercado Pago en ARS integrado" },
  { emoji: "🎯", label: "Metas colectivas con progreso en vivo" },
  { emoji: "🧾", label: "Sin comisiones ocultas ni dólares retenidos" },
  { emoji: "🇦🇷", label: "Comunidad Activa" },
];

export default function LandingHeroClient() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background:radial-gradient(38rem_22rem_at_50%_-10%,rgba(0,163,255,0.35),transparent_70%)]"
      />

      <div className="shell py-16 text-center sm:py-24">
        <span className="pill-accent animate-fade-up">
          <span aria-hidden>🇦🇷</span> Plataforma Argentina · 100% Pesos Argentinos (ARS) · 5%
          Comisión Fija
        </span>

        <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-black leading-[1.05] tracking-tight text-night-50 sm:text-6xl">
          La comunidad que te hace el <span className="text-aguante-400">aguante</span> en cada
          proyecto.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-balance text-base leading-relaxed text-night-300 sm:text-lg">
          Recibí impulsos y propinas de tus seguidores al instante, activá metas colectivas y retirá
          tus fondos directo a tu CBU, CVU o Mercado Pago. Operación 100% en{" "}
          <strong className="text-night-100">Pesos Argentinos (ARS)</strong> con comisión fija del{" "}
          <strong className="text-night-100">5%</strong>.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/crear-perfil" className="btn-primary w-full sm:w-auto">
            Crear mi cuenta gratis
          </Link>
          <Link href="/explorar" className="btn-ghost w-full sm:w-auto">
            Explorar Creadores
          </Link>
        </div>

        <ul className="mt-12 flex flex-wrap items-center justify-center gap-2.5">
          {features.map((feature) => (
            <li key={feature.label} className="pill">
              <span aria-hidden>{feature.emoji}</span>
              {feature.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
