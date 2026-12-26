import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-aguante-300">404</p>
      <h1 className="section-title mt-2">No encontramos ese perfil</h1>
      <p className="muted mx-auto mt-3 max-w-md">
        Puede que el creador haya cambiado su nombre de usuario o que el perfil ya no exista.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/explorar" className="btn-primary">
          Explorar creadores
        </Link>
        <Link href="/" className="btn-ghost">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
