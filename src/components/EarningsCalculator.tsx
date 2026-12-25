"use client";

import { useMemo, useState } from "react";

import { formatARS, formatNumber } from "@/lib/format";

const PRICE_OPTIONS = [500, 1000, 1500, 2000, 5000, 10000];
const IMPULSE_OPTIONS = [1, 3, 6];
const FEE_RATE = 5;

export default function EarningsCalculator() {
  const [followers, setFollowers] = useState(60);
  const [price, setPrice] = useState(1500);
  const [impulses, setImpulses] = useState(2);

  const results = useMemo(() => {
    const gross = followers * impulses * price;
    const fee = Math.round((gross * FEE_RATE) / 100);
    return { gross, fee, net: gross - fee };
  }, [followers, impulses, price]);

  return (
    <div className="card">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <div>
            <label className="label" htmlFor="calc-followers">
              Seguidores que te impulsan por mes
            </label>
            <div className="flex items-center gap-3">
              <input
                id="calc-followers"
                type="range"
                min={5}
                max={500}
                step={5}
                value={followers}
                onChange={(event) => setFollowers(Number(event.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-night-800 accent-aguante-500"
              />
              <span className="w-16 text-right font-semibold text-night-50">
                {formatNumber(followers)}
              </span>
            </div>
          </div>

          <div>
            <span className="label">Valor por cada impulso (en ARS)</span>
            <div className="flex flex-wrap gap-2">
              {PRICE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setPrice(option)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    price === option
                      ? "border-aguante-500 bg-aguante-500/15 text-aguante-200"
                      : "border-night-700 text-night-300 hover:border-night-600"
                  }`}
                >
                  {formatARS(option)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="label">Impulsos promedio por seguidor ⚡</span>
            <div className="flex flex-wrap gap-2">
              {IMPULSE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setImpulses(option)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    impulses === option
                      ? "border-aguante-500 bg-aguante-500/15 text-aguante-200"
                      : "border-night-700 text-night-300 hover:border-night-600"
                  }`}
                >
                  {option} {option === 1 ? "impulso" : "impulsos"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-night-800 bg-night-950/70 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-night-400">
              Ingresos Estimados
              <span className="ml-1 text-night-300">Mensual</span>
            </p>
            <p className="mt-1 text-2xl font-black text-night-50">
              {formatARS(results.net)}
            </p>
          </div>

          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-night-300">
                Volumen Bruto ({formatNumber(followers * impulses)} impulsos):
              </dt>
              <dd className="font-semibold text-night-50">{formatARS(results.gross)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-night-300">Comisión fija Aguante (5%):</dt>
              <dd className="font-semibold text-amber-300">- {formatARS(results.fee)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-night-800 pt-2">
              <dt className="text-night-300">Tu ganancia neta en mano (95%):</dt>
              <dd className="text-lg font-black text-aguante-300">{formatARS(results.net)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <p className="mt-6 flex items-start gap-2 rounded-xl border border-aguante-500/20 bg-aguante-500/5 p-4 text-sm text-night-300">
        <span aria-hidden>💡</span>
        En plataformas del exterior podés perder hasta un 25% entre comisiones y cotizaciones de
        cambio desfavorables. En Aguante operás 100% en ARS.
      </p>
    </div>
  );
}
