"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type SyncState = "idle" | "syncing" | "done" | "pending" | "error";

export default function PostDonacionClient({
  donationId,
  estado,
}: {
  donationId: number | null;
  estado: string | null;
}) {
  const [state, setState] = useState<SyncState>(estado === "fallida" ? "error" : "idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!donationId) {
      if (estado === "fallida") {
        setState("error");
        setMessage("El pago no se completó. Podés reintentar desde el perfil del creador.");
      } else {
        setState("pending");
      }
      return;
    }

    let cancelled = false;

    async function sync() {
      setState("syncing");
      try {
        const response = await fetch(`/api/donations/${donationId}/sync`, { method: "POST" });
        const payload = (await response.json()) as {
          success: boolean;
          status?: string;
          pending?: boolean;
          error?: string;
        };

        if (cancelled) return;

        if (!payload.success) {
          setState("error");
          setMessage(payload.error ?? "No pudimos verificar el pago");
          return;
        }

        if (payload.status === "completed") {
          setState("done");
          setMessage("¡Listo! Tu impulso ya está acreditado.");
        } else {
          setState("pending");
          setMessage("Estamos confirmando tu pago con Mercado Pago. Tarda sólo unos segundos.");
        }
      } catch {
        if (!cancelled) {
          setState("error");
          setMessage("No pudimos verificar el pago. Si ya pagaste, el creador lo recibe igual.");
        }
      }
    }

    sync();
    return () => {
      cancelled = true;
    };
  }, [donationId, estado]);

  return (
    <div className="card text-center">
      {state === "syncing" ? (
        <>
          <p className="text-3xl">⏳</p>
          <h1 className="mt-3 text-xl font-bold text-night-50">Confirmando tu impulso…</h1>
          <p className="mt-2 text-sm text-night-300">
            Consultamos el estado del pago en Mercado Pago.
          </p>
        </>
      ) : null}

      {state === "done" ? (
        <>
          <p className="text-3xl">🎉</p>
          <h1 className="mt-3 text-xl font-bold text-night-50">¡Gracias por tu aguante!</h1>
          <p className="mt-2 text-sm text-night-300">{message}</p>
        </>
      ) : null}

      {state === "pending" ? (
        <>
          <p className="text-3xl">🕒</p>
          <h1 className="mt-3 text-xl font-bold text-night-50">Tu pago está en proceso</h1>
          <p className="mt-2 text-sm text-night-300">{message}</p>
          <Link href="/explorar" className="btn-ghost btn-sm mt-6">
            Volver a explorar
          </Link>
        </>
      ) : null}

      {state === "error" ? (
        <>
          <p className="text-3xl">⚠️</p>
          <h1 className="mt-3 text-xl font-bold text-night-50">No pudimos confirmar el pago</h1>
          <p className="mt-2 text-sm text-night-300">{message}</p>
          <Link href="/explorar" className="btn-ghost btn-sm mt-6">
            Volver a explorar
          </Link>
        </>
      ) : null}
    </div>
  );
}
