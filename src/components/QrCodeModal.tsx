"use client";

import { useState } from "react";

import type { CreatorPublic } from "@/lib/types";

export default function QrCodeModal({
  creator,
  open,
  onClose,
}: {
  creator: CreatorPublic;
  open: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const data = creator.alias || creator.cbuCvu;

  async function copy() {
    try {
      await navigator.clipboard.writeText(data);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-night-950/80 p-4 backdrop-blur"
      role="dialog"
      aria-modal="true"
      aria-label="Datos de cobro"
    >
      <div className="card w-full max-w-sm text-center">
        <div className="flex items-start justify-between gap-4 text-left">
          <div>
            <p className="pill-accent">Datos de cobro</p>
            <h2 className="mt-3 text-lg font-bold text-night-50">{creator.displayName}</h2>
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

        <div className="mt-5 rounded-2xl border border-dashed border-aguante-500/40 bg-aguante-500/5 p-5">
          <p className="text-xs uppercase tracking-wider text-night-400">
            {creator.alias ? "Alias" : "CBU / CVU"}
          </p>
          <p className="mt-2 break-all text-lg font-black text-aguante-200">{data}</p>
          {creator.alias && creator.cbuCvu ? (
            <p className="mt-3 break-all text-xs text-night-400">CBU/CVU: {creator.cbuCvu}</p>
          ) : null}
        </div>

        <dl className="mt-4 space-y-1 text-left text-sm text-night-300">
          {creator.bankName ? (
            <div className="flex justify-between">
              <dt>Banco</dt>
              <dd className="font-semibold text-night-100">{creator.bankName}</dd>
            </div>
          ) : null}
          {creator.accountHolder ? (
            <div className="flex justify-between">
              <dt>Titular</dt>
              <dd className="font-semibold text-night-100">{creator.accountHolder}</dd>
            </div>
          ) : null}
          {creator.cuitCuil ? (
            <div className="flex justify-between">
              <dt>CUIT/CUIL</dt>
              <dd className="font-semibold text-night-100">{creator.cuitCuil}</dd>
            </div>
          ) : null}
        </dl>

        <button type="button" onClick={copy} className="btn-primary mt-5 w-full">
          {copied ? "¡Copiado!" : "Copiar"}
        </button>

        <p className="mt-3 text-xs text-night-400">
          Para cobrar desde la app de tu banco, compartí estos datos o usá el código QR que te
          enviamos por email.
        </p>
      </div>
    </div>
  );
}
