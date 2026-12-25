"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { formatARS, formatDate, formatNumber, formatRelativeTime } from "@/lib/format";
import type {
  CreatorPublic,
  DashboardStats,
  DonationPublic,
  GoalPublic,
  WithdrawalPublic,
} from "@/lib/types";

export default function CreatorDashboardClient({
  creator,
  stats,
  goals,
  donations,
  withdrawals,
}: {
  creator: CreatorPublic;
  stats: DashboardStats;
  goals: GoalPublic[];
  donations: DonationPublic[];
  withdrawals: WithdrawalPublic[];
}) {
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalDescription, setGoalDescription] = useState("");
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [notice, setNotice] = useState("");

  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawCbu, setWithdrawCbu] = useState(creator.cbuCvu ?? "");
  const [withdrawAlias, setWithdrawAlias] = useState(creator.alias ?? "");
  const [withdrawBank, setWithdrawBank] = useState(creator.bankName ?? "");
  const [withdrawHolder, setWithdrawHolder] = useState(creator.accountHolder ?? "");
  const [withdrawCuit, setWithdrawCuit] = useState(creator.cuitCuil ?? "");

  const pendingWithdrawals = useMemo(
    () => withdrawals.filter((withdrawal) => withdrawal.status === "pending"),
    [withdrawals],
  );

  async function createGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    const response = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: goalTitle,
        description: goalDescription,
        targetAmount: Number(goalTarget),
      }),
    });
    const payload = (await response.json()) as { success: boolean; error?: string };
    if (!payload.success) {
      setNotice(payload.error ?? "No se pudo crear la meta");
      return;
    }
    setGoalTitle("");
    setGoalDescription("");
    setGoalTarget("");
    setNotice("Meta creada. Ya está visible en tu perfil.");
    window.location.reload();
  }

  async function sendReply(donationId: number) {
    const reply = replies[donationId]?.trim();
    if (!reply) return;

    const response = await fetch(`/api/donations/${donationId}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply }),
    });
    const payload = (await response.json()) as { success: boolean; error?: string };
    if (!payload.success) {
      setNotice(payload.error ?? "No se pudo guardar la respuesta");
      return;
    }
    setReplies((current) => ({ ...current, [donationId]: "" }));
    window.location.reload();
  }

  async function requestWithdrawal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    const response = await fetch("/api/withdrawals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(withdrawAmount),
        cbuCvu: withdrawCbu,
        alias: withdrawAlias,
        bankName: withdrawBank,
        accountHolder: withdrawHolder,
        cuitCuil: withdrawCuit,
      }),
    });
    const payload = (await response.json()) as { success: boolean; error?: string };
    if (!payload.success) {
      setNotice(payload.error ?? "No se pudo solicitar el retiro");
      return;
    }
    setWithdrawAmount("");
    setNotice("Retiro solicitado. Queda pendiente de aprobación.");
    window.location.reload();
  }

  return (
    <div className="shell py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            {creator.avatarUrl ? (
              <img
                src={creator.avatarUrl}
                alt={creator.displayName}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : null}
            <div>
              <h1 className="text-2xl font-black tracking-tight text-night-50">
                Panel de {creator.displayName}
              </h1>
              <p className="text-sm text-night-400">@{creator.username}</p>
            </div>
          </div>
          <p className="mt-2 text-sm text-night-300">
            Gestión de impulsos, metas y retiros en Pesos Argentinos (ARS)
          </p>
        </div>

        <Link href={`/${creator.username}`} className="btn-ghost btn-sm">
          Ver mi perfil público
        </Link>
      </div>

      {notice ? (
        <p className="mt-5 rounded-xl border border-aguante-500/40 bg-aguante-500/10 p-3 text-sm text-aguante-200">
          {notice}
        </p>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="stat">
          <p className="stat-label">Balance para Retiro</p>
          <p className="stat-value text-aguante-300">{formatARS(stats.availableBalance)}</p>
          <p className="mt-1 text-xs text-night-400">Neto disponible ya acreditado</p>
        </div>
        <div className="stat">
          <p className="stat-label">Total Recaudado Bruto</p>
          <p className="stat-value">{formatARS(stats.totalGrossEarned)}</p>
          <p className="mt-1 text-xs text-night-400">Total donado por tu comunidad en ARS</p>
        </div>
        <div className="stat">
          <p className="stat-label">Comisión Aguante ({stats.feeRatePercent}%)</p>
          <p className="stat-value text-amber-300">- {formatARS(stats.totalFeesPaid)}</p>
          <p className="mt-1 text-xs text-night-400">5% fijo retenido automáticamente</p>
        </div>
        <div className="stat">
          <p className="stat-label">Impulsos Recibidos</p>
          <p className="stat-value">⚡ {formatNumber(stats.totalImpulses)}</p>
          <p className="mt-1 text-xs text-night-400">
            En {stats.donationsCount} operaciones de donación
          </p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="section-title">Historial de Donantes y Mensajes</h2>
        <p className="mt-1 text-sm text-night-300">
          Todas las donaciones recibidas por Mercado Pago con el desglose del 5% de comisión.
        </p>

        {donations.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-night-700 p-6 text-center text-sm text-night-400">
            Todavía no recibiste impulsos.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-night-400">
                <tr>
                  <th className="py-3 pr-4 font-semibold">Donante</th>
                  <th className="py-3 pr-4 font-semibold">Impulsos</th>
                  <th className="py-3 pr-4 font-semibold">Bruto ARS</th>
                  <th className="py-3 pr-4 font-semibold">Comisión 5%</th>
                  <th className="py-3 pr-4 font-semibold">Neto Acreditado</th>
                  <th className="py-3 pr-4 font-semibold">Mensaje</th>
                  <th className="py-3 font-semibold">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-night-800">
                {donations.map((donation) => (
                  <tr key={donation.id} className="align-top">
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-night-50">
                        {donation.isAnonymous ? "Anónimo" : donation.donorName}
                      </p>
                      <p className="text-xs text-night-400">{donation.mpPaymentId}</p>
                    </td>
                    <td className="py-4 pr-4 text-night-200">⚡ {donation.impulseCount}</td>
                    <td className="py-4 pr-4 text-night-200">{formatARS(donation.grossAmount)}</td>
                    <td className="py-4 pr-4 text-amber-300">- {formatARS(donation.feeAmount)}</td>
                    <td className="py-4 pr-4 font-semibold text-aguante-300">
                      {formatARS(donation.netAmount)}
                    </td>
                    <td className="py-4 pr-4">
                      {donation.message ? (
                        <p className="max-w-xs text-night-200">“{donation.message}”</p>
                      ) : (
                        <span className="text-night-500">—</span>
                      )}
                      {donation.creatorReply ? (
                        <p className="mt-1 max-w-xs text-xs text-aguante-300">
                          ↪ {donation.creatorReply}
                        </p>
                      ) : (
                        <div className="mt-2 flex max-w-xs gap-2">
                          <input
                            className="input h-8 py-0 text-xs"
                            placeholder="Responder..."
                            value={replies[donation.id] ?? ""}
                            onChange={(event) =>
                              setReplies((current) => ({
                                ...current,
                                [donation.id]: event.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() => sendReply(donation.id)}
                            className="btn-ghost btn-sm h-8"
                          >
                            Enviar
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="py-4 text-xs text-night-400">
                      {formatRelativeTime(donation.createdAt)}
                      <br />
                      <span className="text-night-500">{formatDate(donation.createdAt)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="text-lg font-bold text-night-50">Solicitar Retiro</h2>
          <p className="mt-1 text-xs text-night-400">Monto mínimo: $1.000 ARS</p>

          <form onSubmit={requestWithdrawal} className="mt-4 space-y-4">
            <div>
              <label className="label" htmlFor="withdraw-amount">
                Monto (ARS)
              </label>
              <input
                id="withdraw-amount"
                type="number"
                min={1000}
                className="input"
                value={withdrawAmount}
                onChange={(event) => setWithdrawAmount(event.target.value)}
                required
              />
              <p className="mt-1 text-xs text-night-400">
                Disponible: {formatARS(stats.availableBalance)}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="withdraw-cbu">
                  CBU / CVU
                </label>
                <input
                  id="withdraw-cbu"
                  className="input"
                  value={withdrawCbu}
                  onChange={(event) => setWithdrawCbu(event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="withdraw-alias">
                  Alias
                </label>
                <input
                  id="withdraw-alias"
                  className="input"
                  value={withdrawAlias}
                  onChange={(event) => setWithdrawAlias(event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="withdraw-bank">
                  Banco
                </label>
                <input
                  id="withdraw-bank"
                  className="input"
                  value={withdrawBank}
                  onChange={(event) => setWithdrawBank(event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="withdraw-cuit">
                  CUIT / CUIL
                </label>
                <input
                  id="withdraw-cuit"
                  className="input"
                  value={withdrawCuit}
                  onChange={(event) => setWithdrawCuit(event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="withdraw-holder">
                  Titular
                </label>
                <input
                  id="withdraw-holder"
                  className="input"
                  value={withdrawHolder}
                  onChange={(event) => setWithdrawHolder(event.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full">
              Solicitar retiro
            </button>
          </form>

          {withdrawals.length > 0 ? (
            <ul className="mt-5 space-y-2">
              {withdrawals.map((withdrawal) => (
                <li
                  key={withdrawal.id}
                  className="flex items-center justify-between rounded-lg border border-night-800 bg-night-950/60 px-3 py-2 text-sm"
                >
                  <span className="text-night-100">{formatARS(withdrawal.amount)}</span>
                  <span
                    className={`text-xs font-semibold ${
                      withdrawal.status === "approved"
                        ? "text-emerald-300"
                        : withdrawal.status === "rejected"
                          ? "text-red-300"
                          : "text-amber-300"
                    }`}
                  >
                    {withdrawal.status === "approved"
                      ? "Aprobado"
                      : withdrawal.status === "rejected"
                        ? "Rechazado"
                        : "Pendiente"}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {pendingWithdrawals.length > 0 ? (
            <p className="mt-3 text-xs text-night-400">
              Tenés {pendingWithdrawals.length} retiro(s) pendiente(s) de aprobación.
            </p>
          ) : null}
        </section>

        <section className="card">
          <h2 className="text-lg font-bold text-night-50">Metas Colectivas</h2>
          <p className="mt-1 text-xs text-night-400">
            Fijá un objetivo con barra de progreso pública.
          </p>

          <ul className="mt-4 space-y-3">
            {goals.map((goal) => (
              <li key={goal.id} className="rounded-xl border border-night-800 bg-night-950/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-night-50">{goal.title}</p>
                  <span className="pill">{goal.status === "completed" ? "Completada" : "En curso"}</span>
                </div>
                <p className="mt-1 text-xs text-night-400">
                  {formatARS(goal.currentAmount)} de {formatARS(goal.targetAmount)}
                </p>
              </li>
            ))}
          </ul>

          <form onSubmit={createGoal} className="mt-5 space-y-3 border-t border-night-800 pt-5">
            <div>
              <label className="label" htmlFor="goal-title">
                Título de la meta
              </label>
              <input
                id="goal-title"
                className="input"
                value={goalTitle}
                onChange={(event) => setGoalTitle(event.target.value)}
                placeholder="Grabar y masterizar mi nuevo single"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="goal-target">
                Monto objetivo (ARS)
              </label>
              <input
                id="goal-target"
                type="number"
                min={1}
                className="input"
                value={goalTarget}
                onChange={(event) => setGoalTarget(event.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="goal-description">
                Descripción
              </label>
              <textarea
                id="goal-description"
                rows={2}
                className="input resize-none"
                value={goalDescription}
                onChange={(event) => setGoalDescription(event.target.value)}
              />
            </div>
            <button type="submit" className="btn-ghost w-full">
              Crear meta
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
