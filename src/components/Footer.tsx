import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-night-800/70 bg-night-950/60">
      <div className="shell py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <p className="flex items-center gap-2 text-lg font-black tracking-tight text-night-50">
              <span aria-hidden>🇦🇷</span> Aguante
            </p>
            <p className="mt-3 text-sm leading-relaxed text-night-300">
              Tus fondos se acreditan de forma inmediata en Pesos Argentinos a través de Mercado Pago.
              El creador recibe el 95% neto sin sorpresas cambiarias ni intermediarios del exterior.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-night-400">
                Plataforma
              </p>
              <ul className="space-y-2 text-night-300">
                <li>
                  <Link href="/explorar" className="transition hover:text-aguante-300">
                    Explorar creadores
                  </Link>
                </li>
                <li>
                  <Link href="/crear-perfil" className="transition hover:text-aguante-300">
                    Crear mi cuenta
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition hover:text-aguante-300">
                    Ingresar
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-night-400">
                Creadores
              </p>
              <ul className="space-y-2 text-night-300">
                <li>
                  <Link href="/mateo_musica" className="transition hover:text-aguante-300">
                    Mateo Silveira
                  </Link>
                </li>
                <li>
                  <Link href="/sofi_ilustra" className="transition hover:text-aguante-300">
                    Sofía Ilustra
                  </Link>
                </li>
                <li>
                  <Link href="/lucas_tech" className="transition hover:text-aguante-300">
                    Lucas Tech &amp; Código
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-night-800/70 pt-6 text-xs text-night-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Aguante · Operación 100% en Pesos Argentinos (ARS).</p>
          <p>Comisión fija del 5%. Sin comisiones ocultas ni dólares retenidos.</p>
        </div>
      </div>
    </footer>
  );
}
