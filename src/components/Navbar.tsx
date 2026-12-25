import Link from "next/link";

import AuthWidget from "@/components/AuthWidget";

const links = [
  { href: "/explorar", label: "Explorar" },
  { href: "/#metas", label: "Metas" },
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/#faq", label: "FAQ" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-night-800/70 bg-night-950/80 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-black tracking-tight">
          <span aria-hidden className="text-lg">
            🇦🇷
          </span>
          <span className="text-night-50">Aguante</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-night-300 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-aguante-300">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <AuthWidget />
          <Link href="/crear-perfil" className="btn-primary btn-sm hidden sm:inline-flex">
            Crear mi cuenta gratis
          </Link>
        </div>
      </div>
    </header>
  );
}
