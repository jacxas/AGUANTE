"use client";

import { useState } from "react";

import { formatARS } from "@/lib/format";

const CATEGORIES = [
  "Música & Audio",
  "Arte & Diseño",
  "Podcast & Medios",
  "Educación & Tech",
  "Cine & Fotografía",
  "Gastronomía",
  "Deportes",
  "Ciencia",
];

const IMPULSE_PRICES = [500, 1000, 1500, 2000, 5000];

export default function CreatorProfileForm() {
  const [form, setForm] = useState({
    username: "",
    displayName: "",
    email: "",
    password: "",
    bio: "",
    category: CATEGORIES[0],
    impulsePrice: 1000,
    avatarUrl: "",
    bannerUrl: "",
    instagram: "",
    twitter: "",
    youtube: "",
    twitch: "",
    website: "",
    cbuCvu: "",
    alias: "",
    bankName: "",
    cuitCuil: "",
    accountHolder: "",
  });

  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  function update(field: keyof typeof form, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as { success: boolean; error?: string };

      if (!payload.success) {
        setMessage(payload.error ?? "No se pudo crear el perfil");
        setStatus("error");
        return;
      }

      setMessage("¡Listo! Ya podés abrir tu panel de creador.");
      setStatus("done");
      window.location.href = "/dashboard";
    } catch (error) {
      console.error(error);
      setMessage("No se pudo crear el perfil");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="username">
            Nombre de usuario
          </label>
          <input
            id="username"
            className="input"
            value={form.username}
            onChange={(event) => update("username", event.target.value)}
            placeholder="mateo_musica"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="displayName">
            Nombre para mostrar
          </label>
          <input
            id="displayName"
            className="input"
            value={form.displayName}
            onChange={(event) => update("displayName", event.target.value)}
            placeholder="Mateo Silveira"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="input"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="vos@ejemplo.com.ar"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="password">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            className="input"
            value={form.password}
            onChange={(event) => update("password", event.target.value)}
            placeholder="Mínimo 8 caracteres"
            required
            minLength={8}
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="bio">
          Contá qué hacés
        </label>
        <textarea
          id="bio"
          rows={3}
          className="input resize-none"
          value={form.bio}
          onChange={(event) => update("bio", event.target.value)}
          placeholder="Músico independiente & productor en Villa Crespo..."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="category">
            Rubro
          </label>
          <select
            id="category"
            className="input"
            value={form.category}
            onChange={(event) => update("category", event.target.value)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="label">Valor por defecto de tu impulso</span>
          <div className="flex flex-wrap gap-2">
            {IMPULSE_PRICES.map((price) => (
              <button
                key={price}
                type="button"
                onClick={() => update("impulsePrice", price)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  form.impulsePrice === price
                    ? "border-aguante-500 bg-aguante-500/15 text-aguante-200"
                    : "border-night-700 text-night-300 hover:border-night-600"
                }`}
              >
                {formatARS(price)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="avatarUrl">
            URL de tu foto de perfil
          </label>
          <input
            id="avatarUrl"
            className="input"
            value={form.avatarUrl}
            onChange={(event) => update("avatarUrl", event.target.value)}
            placeholder="https://..."
          />
        </div>
        <div>
          <label className="label" htmlFor="bannerUrl">
            URL de tu banner
          </label>
          <input
            id="bannerUrl"
            className="input"
            value={form.bannerUrl}
            onChange={(event) => update("bannerUrl", event.target.value)}
            placeholder="https://..."
          />
        </div>
      </div>

      <fieldset className="rounded-xl border border-night-800 p-4">
        <legend className="px-2 text-xs font-semibold uppercase tracking-wider text-night-400">
          Redes
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["instagram", "twitter", "youtube", "twitch", "website"] as const).map((key) => (
            <div key={key}>
              <label className="label" htmlFor={key}>
                {key === "twitter" ? "Twitter / X" : key}
              </label>
              <input
                id={key}
                className="input"
                value={form[key]}
                onChange={(event) => update(key, event.target.value)}
                placeholder={key === "website" ? "https://..." : "@usuario"}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className="rounded-xl border border-night-800 p-4">
        <legend className="px-2 text-xs font-semibold uppercase tracking-wider text-night-400">
          Datos de cobro
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="cbuCvu">
              CBU / CVU
            </label>
            <input
              id="cbuCvu"
              className="input"
              value={form.cbuCvu}
              onChange={(event) => update("cbuCvu", event.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="alias">
              Alias de Mercado Pago
            </label>
            <input
              id="alias"
              className="input"
              value={form.alias}
              onChange={(event) => update("alias", event.target.value)}
              placeholder="tu.alias.mp"
            />
          </div>
          <div>
            <label className="label" htmlFor="bankName">
              Banco
            </label>
            <input
              id="bankName"
              className="input"
              value={form.bankName}
              onChange={(event) => update("bankName", event.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="cuitCuil">
              CUIT / CUIL
            </label>
            <input
              id="cuitCuil"
              className="input"
              value={form.cuitCuil}
              onChange={(event) => update("cuitCuil", event.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="accountHolder">
              Titular de la cuenta
            </label>
            <input
              id="accountHolder"
              className="input"
              value={form.accountHolder}
              onChange={(event) => update("accountHolder", event.target.value)}
            />
          </div>
        </div>
      </fieldset>

      {message ? (
        <p
          className={`rounded-xl border p-3 text-sm ${
            status === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-300"
              : "border-aguante-500/40 bg-aguante-500/10 text-aguante-200"
          }`}
        >
          {message}
        </p>
      ) : null}

      <button type="submit" className="btn-primary w-full" disabled={status === "sending"}>
        {status === "sending" ? "Creando tu perfil..." : "Crear mi cuenta gratis"}
      </button>
    </form>
  );
}
