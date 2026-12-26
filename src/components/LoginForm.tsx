"use client";

import Link from "next/link";
import { useState } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = (await response.json()) as { success: boolean; error?: string };

      if (!payload.success) {
        setError(payload.error ?? "No se pudo iniciar sesión");
        setStatus("error");
        return;
      }

      window.location.href = "/dashboard";
    } catch (submitError) {
      console.error(submitError);
      setError("No se pudo iniciar sesión");
      setStatus("error");
    }
  }

  return (
    <div className="card w-full max-w-md">
      <div className="grid grid-cols-2 gap-3">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/api/auth/mercadopago" className="btn-ghost">
          <span aria-hidden>🟡</span> Mercado Pago
        </a>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/api/auth/mercadolibre" className="btn-ghost">
          <span aria-hidden>🟦</span> Mercado Libre
        </a>
      </div>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-night-500">
        <span className="h-px flex-1 bg-night-800" />
        o con email
        <span className="h-px flex-1 bg-night-800" />
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="vos@ejemplo.com.ar"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="login-password">
            Contraseña
          </label>
          <input
            id="login-password"
            type="password"
            className="input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        {error ? (
          <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        ) : null}

        <button type="submit" className="btn-primary w-full" disabled={status === "sending"}>
          {status === "sending" ? "Ingresando..." : "Ingresar"}
        </button>
      </form>

      <p className="mt-4 text-xs text-night-400">
        Tus datos se guardan encriptados y la sesión viaja en una cookie segura.
      </p>

      <p className="mt-3 text-sm text-night-300">
        ¿Todavía no tenés cuenta?{" "}
        <Link href="/crear-perfil" className="font-semibold text-aguante-300 hover:text-aguante-200">
          Creá tu perfil gratis
        </Link>
      </p>
    </div>
  );
}
