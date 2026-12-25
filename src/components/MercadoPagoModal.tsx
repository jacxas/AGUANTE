"use client";

import { formatARS } from "@/lib/format";

export default function MercadoPagoModal({
  open,
  checkoutUrl,
  total,
  creatorName,
  onClose,
}: {
  open: boolean;
  checkoutUrl: string | null;
  total: number;
  creatorName: string;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-night-950/80 p-4 backdrop-blur"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout de Mercado Pago"
    >
      <div className="card w-full max-w-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="pill-accent">Mercado Pago · ARS</p>
            <h2 className="mt-3 text-xl font-bold text-night-50">Pago protegido</h2>
            <p className="mt-1 text-sm text-night-300">
              Estás por enviar <strong className="text-night-50">{formatARS(total)}</strong> a{" "}
              {creatorName}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-full p-1.5 text-night-400 transition hover:bg-night-800 hover:text-night-100"
          >
            ✕
          </button>
        </div>

        <ul className="mt-5 space-y-2 text-sm text-night-300">
          <li>✅ Pagás con dinero en cuenta, débito o transferencia.</li>
          <li>✅ Sin comisiones ocultas: Aguante retiene solo el 5%.</li>
          <li>✅ El creador recibe el 95% neto en pesos argentinos.</li>
        </ul>

        {checkoutUrl ? (
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-6 w-full"
          >
            Ir al checkout de Mercado Pago
          </a>
        ) : (
          <p className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-200">
            Modo demostración: todavía no hay una cuenta de Mercado Pago conectada, así que no se
            cobra dinero real.
          </p>
        )}

        <button type="button" onClick={onClose} className="btn-ghost mt-3 w-full">
          Cerrar
        </button>
      </div>
    </div>
  );
}
