"use client";

import { useEffect, useMemo, useState } from "react";

import { formatARS } from "@/lib/format";
import type { CreatorPublic } from "@/lib/types";

const QUICK_AMOUNTS = [1, 3, 5, 10];

export default function DonationWidget({
  creator,
  demoMode = true,
}: {
  creator: CreatorPublic;
  demoMode?: boolean;
}) {
  const [quantity, setQuantity] = useState(3);
  const [customQuantity, setCustomQuantity] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState("");

  const [status, setStatus] = useState<"idle" | "sending" | "redirecting" | "done" | "error">(
    "idle",
  );
  const [error, setError] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  // Con Mercado Pago configurado el donante va al checkout y vuelve a
  // /post-donacion, que confirma el pago contra la API.
  useEffect(() => {
    if (status === "redirecting" && checkoutUrl) {
      window.location.href = checkoutUrl;
    }
  }, [status, checkoutUrl]);

  const resolvedQuantity = useMemo(() => {
    const custom = Number(customQuantity);
    if (customQuantity && Number.isFinite(custom) && custom > 0) return Math.round(custom);
    return quantity;
  }, [customQuantity, quantity]);

  const total = resolvedQuantity * Number(creator.impulsePrice);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorUsername: creator.username,
          impulseCount: resolvedQuantity,
          donorName,
          donorEmail,
          isAnonymous,
          message,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        error?: string;
        demo?: boolean;
        mode?: "demo" | "live";
        checkoutUrl?: string | null;
      };

      if (!payload.success) {
        setError(payload.error ?? "No se pudo registrar el impulso");
        setStatus("error");
        return;
      }

      if (payload.checkoutUrl) {
        setCheckoutUrl(payload.checkoutUrl);
        setStatus("redirecting");
      } else if (payload.mode === "live") {
        setError("No pudimos abrir el checkout de Mercado Pago. Probá de nuevo en un momento.");
        setStatus("error");
      } else {
        setStatus("done");
      }
    } catch (submitError) {
      console.error(submitError);
      setError("No se pudo registrar el impulso");
      setStatus("error");
    }
  }

  if (status === "redirecting") {
    return (
      <div className="card border-aguante-500/40 bg-aguante-500/5 text-center">
        <p className="text-2xl">💳</p>
        <h3 className="mt-2 text-lg font-bold text-night-50">Te llevamos al checkout</h3>
        <p className="mt-2 text-sm text-night-300">
          Te falta un paso: pagar {formatARS(total)} a {creator.displayName} con Mercado Pago.
          Cuando termines, volvés al sitio y confirmamos tu impulso al instante.
        </p>
        {checkoutUrl ? (
          <a href={checkoutUrl} rel="noreferrer" className="btn-primary mt-5 w-full">
            Ir al checkout de Mercado Pago
          </a>
        ) : null}
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="card border-aguante-500/40 bg-aguante-500/5 text-center">
        <p className="text-2xl">🎉</p>
        <h3 className="mt-2 text-lg font-bold text-night-50">¡Gracias por tu aguante!</h3>
        <p className="mt-2 text-sm text-night-300">
          Tu impulso de {formatARS(total)} ya está acreditado para {creator.displayName}.
        </p>
        <button
          type="button"
          className="btn-ghost btn-sm mt-5"
          onClick={() => {
            setStatus("idle");
            setMessage("");
          }}
        >
          Enviar otro impulso
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-night-50">Apoyá el contenido de</h3>
        <span className="pill-accent">1 Impulso = {formatARS(creator.impulsePrice)}</span>
      </div>
      <p className="mt-1 text-sm text-night-400">{creator.displayName}</p>

      <fieldset className="mt-5">
        <legend className="label">¿Cuántos impulsos querés enviar?</legend>
        <div className="flex flex-wrap gap-2">
          {QUICK_AMOUNTS.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => {
                setQuantity(amount);
                setCustomQuantity("");
              }}
              className={`h-10 w-10 rounded-full border text-sm font-bold transition ${
                !customQuantity && quantity === amount
                  ? "border-aguante-500 bg-aguante-500/20 text-aguante-200"
                  : "border-night-700 text-night-300 hover:border-night-600"
              }`}
            >
              {amount}
            </button>
          ))}

          <label className="flex items-center gap-2 text-xs text-night-400">
            ⚡
            <input
              type="number"
              min={1}
              value={customQuantity}
              onChange={(event) => {
                setCustomQuantity(event.target.value);
              }}
              placeholder="Personalizada"
              aria-label="Cantidad personalizada de impulsos"
              className="input h-10 w-28 py-0"
            />
          </label>
        </div>
      </fieldset>

      <div className="mt-5 flex items-center justify-between rounded-xl border border-night-800 bg-night-950/60 px-4 py-3">
        <span className="text-sm text-night-300">
          Total de tu aporte ({resolvedQuantity} impulsos × {formatARS(creator.impulsePrice)})
        </span>
        <span className="text-xl font-black text-aguante-300">{formatARS(total)}</span>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="label" htmlFor="donor-name">
            Tu Nombre o Apodo
          </label>
          <input
            id="donor-name"
            className="input"
            value={donorName}
            onChange={(event) => setDonorName(event.target.value)}
            placeholder={isAnonymous ? "Anónimo" : "Ej: Juan"}
            disabled={isAnonymous}
            required={!isAnonymous}
          />
          <label className="mt-2 flex items-center gap-2 text-xs text-night-400">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(event) => setIsAnonymous(event.target.checked)}
              className="h-4 w-4 rounded border-night-600 bg-night-900 accent-aguante-500"
            />
            Donar en silencio / anónimo
          </label>
        </div>

        <div>
          <label className="label" htmlFor="donor-message">
            Mensaje de aliento (opcional) <span className="text-night-500">{message.length}/280</span>
          </label>
          <textarea
            id="donor-message"
            rows={3}
            maxLength={280}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Dejale unas palabras a tu creador..."
            className="input resize-none"
          />
        </div>

        <div>
          <label className="label" htmlFor="donor-email">
            Email (opcional, para tu comprobante)
          </label>
          <input
            id="donor-email"
            type="email"
            className="input"
            value={donorEmail}
            onChange={(event) => setDonorEmail(event.target.value)}
            placeholder="tu@email.com"
          />
        </div>
      </div>

      {demoMode ? (
        <p className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-200">
          Sin cuenta de Mercado Pago configurada, el pago corre en modo demostración (no se cobra
          dinero real).
        </p>
      ) : (
        <p className="mt-5 rounded-xl border border-night-800 bg-night-950/60 p-3 text-xs text-night-300">
          El pago se hace con Mercado Pago en pesos argentinos (tarjeta, débito o saldo).
        </p>
      )}

      {error ? (
        <p className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn-primary mt-5 w-full" disabled={status === "sending"}>
        {status === "sending" ? "Enviando..." : `Apoyar con ${formatARS(total)}`}
      </button>

      <p className="mt-3 text-center text-xs text-night-400">
        Pago protegido en ARS · Comisión fija Aguante: 5%
      </p>
    </form>
  );
}
