import Link from "next/link";

import LoginForm from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ingresar — Aguante",
  description: "Ingresá a tu cuenta de Aguante con Mercado Pago, Mercado Libre o tu email.",
};

const ERROR_MESSAGES: Record<string, string> = {
  mercadopago_no_configurado:
    "El ingreso con Mercado Pago todavía no está habilitado en este sitio. Probá con Mercado Libre o con tu email.",
  mercadolibre_no_configurado:
    "El ingreso con Mercado Libre todavía no está habilitado en este sitio. Probá con Mercado Pago o con tu email.",
  oauth_fallido: "No pudimos completar el ingreso con Mercado. Probá con tu email.",
  codigo_ausente: "El proveedor no devolvió el código de autorización. Probá de nuevo.",
  estado_invalido: "La sesión de ingreso expiró. Volvé a intentarlo.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMessage = error ? ERROR_MESSAGES[error] : null;

  return (
    <div className="shell py-16">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <Link href="/" className="text-lg font-black tracking-tight text-night-50">
          Aguante <span aria-hidden>🇦🇷</span>
        </Link>

        <h1 className="mt-6 text-3xl font-black tracking-tight text-night-50">Ingresá a tu cuenta</h1>
        <p className="muted mt-2">
          Usá tu cuenta de Mercado Pago, Mercado Libre o tu email para iniciar sesión o registrarte.
        </p>

        {errorMessage ? (
          <p className="mt-5 w-full rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            {errorMessage}
          </p>
        ) : null}

        <div className="mt-8 w-full">
          <LoginForm />
        </div>

        <Link href="/" className="mt-8 text-sm text-night-300 hover:text-aguante-300">
          ← Volver al inicio
        </Link>
      </div>
    </div>
  );
}
