"use client";

import { useState } from "react";

export default function AdminGate({ children }: { children: React.ReactNode }) {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const [authorized, setAuthorized] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");

    const response = await fetch("/api/admin/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const payload = (await response.json()) as { success: boolean; error?: string };

    if (!payload.success) {
      setError(payload.error ?? "No se pudo validar la contraseña");
      setStatus("error");
      return;
    }

    setAuthorized(true);
    setStatus("idle");
  }

  if (authorized) return <>{children}</>;

  return (
    <div className="shell py-16">
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-black tracking-tight text-night-50">Panel de Administración</h1>
        <p className="mt-2 text-sm text-night-300">
          Ingresá la contraseña de administración para continuar.
        </p>

        <form onSubmit={submit} className="card mt-6">
          <label className="label" htmlFor="admin-password">
            Contraseña de administración
          </label>
          <input
            id="admin-password"
            type="password"
            className="input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error ? (
            <p className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </p>
          ) : null}

          <button type="submit" className="btn-primary mt-4 w-full" disabled={status === "sending"}>
            {status === "sending" ? "Validando..." : "Entrar al panel"}
          </button>

          <p className="mt-3 text-xs text-night-400">
            La contraseña se configura en la variable de entorno ADMIN_PASSWORD del sitio.
          </p>
        </form>
      </div>
    </div>
  );
}
