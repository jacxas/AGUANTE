"use client";

import { useEffect, useState } from "react";

import { formatARS, formatDate } from "@/lib/format";
import type { CreatorPublic, WithdrawalPublic } from "@/lib/types";

export default function AdminPanelClient() {
  const [withdrawals, setWithdrawals] = useState<WithdrawalPublic[]>([]);
  const [creators, setCreators] = useState<CreatorPublic[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [references, setReferences] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [withdrawalsResponse, creatorsResponse] = await Promise.all([
        fetch("/api/withdrawals", { cache: "no-store" }),
        fetch("/api/creators", { cache: "no-store" }),
      ]);

      const withdrawalsPayload = (await withdrawalsResponse.json()) as {
        success: boolean;
        withdrawals?: WithdrawalPublic[];
      };
      const creatorsPayload = (await creatorsResponse.json()) as {
        success: boolean;
        creators?: CreatorPublic[];
      };

      setWithdrawals(withdrawalsPayload.withdrawals ?? []);
      setCreators(creatorsPayload.creators ?? []);
      setError("");
    } catch (loadError) {
      console.error(loadError);
      setError("No se pudo cargar el panel");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function update(withdrawalId: number, status: "approved" | "rejected") {
    const response = await fetch(`/api/admin/withdrawals/${withdrawalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        adminNote: notes[withdrawalId] ?? "",
        transferReference: references[withdrawalId] ?? "",
      }),
    });
    const payload = (await response.json()) as { success: boolean; error?: string };
    if (!payload.success) {
      setError(payload.error ?? "No se pudo actualizar el retiro");
      return;
    }
    await load();
  }

  const pending = withdrawals.filter((withdrawal) => withdrawal.status === "pending");
  const gross = creators.reduce((acc, creator) => acc + Number(creator.totalGrossEarned), 0);
  const fees = creators.reduce((acc, creator) => acc + Number(creator.totalFeesPaid), 0);

  return (
    <div className="shell py-10">
      <h1 className="text-2xl font-black tracking-tight text-night-50">Panel de Administración</h1>
      <p className="mt-1 text-sm text-night-300">
        Retiros, creadores y métricas de Aguante en Pesos Argentinos (ARS).
      </p>

      {error ? (
        <p className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="stat">
          <p className="stat-label">Creadores</p>
          <p className="stat-value">{creators.length}</p>
        </div>
        <div className="stat">
          <p className="stat-label">Recaudado bruto</p>
          <p className="stat-value text-base">{formatARS(gross)}</p>
        </div>
        <div className="stat">
          <p className="stat-label">Comisiones (5%)</p>
          <p className="stat-value text-base text-amber-300">{formatARS(fees)}</p>
        </div>
        <div className="stat">
          <p className="stat-label">Retiros pendientes</p>
          <p className="stat-value">{pending.length}</p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="section-title">Retiros</h2>

        {loading ? (
          <p className="mt-4 text-sm text-night-400">Cargando...</p>
        ) : withdrawals.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-night-700 p-6 text-center text-sm text-night-400">
            No hay retiros cargados.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {withdrawals.map((withdrawal) => (
              <li key={withdrawal.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-bold text-night-50">{formatARS(withdrawal.amount)}</p>
                    <p className="text-sm text-night-300">
                      {creators.find((creator) => creator.id === withdrawal.creatorId)?.displayName ??
                        `Creador #${withdrawal.creatorId}`}
                    </p>
                    <p className="mt-1 text-xs text-night-400">
                      {withdrawal.alias ? `Alias: ${withdrawal.alias}` : `CBU: ${withdrawal.cbuCvu}`}
                      {withdrawal.bankName ? ` · ${withdrawal.bankName}` : ""}
                      {withdrawal.accountHolder ? ` · ${withdrawal.accountHolder}` : ""}
                    </p>
                    <p className="mt-1 text-xs text-night-500">
                      {formatDate(withdrawal.createdAt)} ·{" "}
                      <span
                        className={
                          withdrawal.status === "approved"
                            ? "text-emerald-300"
                            : withdrawal.status === "rejected"
                              ? "text-red-300"
                              : "text-amber-300"
                        }
                      >
                        {withdrawal.status}
                      </span>
                    </p>
                  </div>

                  <div className="w-full max-w-sm space-y-2">
                    <input
                      className="input h-9 py-0 text-xs"
                      placeholder="Nota del admin"
                      value={notes[withdrawal.id] ?? ""}
                      onChange={(event) =>
                        setNotes((current) => ({ ...current, [withdrawal.id]: event.target.value }))
                      }
                    />
                    <input
                      className="input h-9 py-0 text-xs"
                      placeholder="Referencia de transferencia"
                      value={references[withdrawal.id] ?? ""}
                      onChange={(event) =>
                        setReferences((current) => ({
                          ...current,
                          [withdrawal.id]: event.target.value,
                        }))
                      }
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => update(withdrawal.id, "approved")}
                        className="btn-primary btn-sm flex-1"
                      >
                        Aprobar
                      </button>
                      <button
                        type="button"
                        onClick={() => update(withdrawal.id, "rejected")}
                        className="btn-ghost btn-sm flex-1"
                      >
                        Rechazar
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="section-title">Creadores</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-night-400">
              <tr>
                <th className="py-3 pr-4 font-semibold">Creador</th>
                <th className="py-3 pr-4 font-semibold">Usuario</th>
                <th className="py-3 pr-4 font-semibold">Bruto</th>
                <th className="py-3 pr-4 font-semibold">Comisión</th>
                <th className="py-3 pr-4 font-semibold">Balance</th>
                <th className="py-3 font-semibold">Verificado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-night-800">
              {creators.map((creator) => (
                <tr key={creator.id}>
                  <td className="py-3 pr-4 font-semibold text-night-50">{creator.displayName}</td>
                  <td className="py-3 pr-4 text-night-300">@{creator.username}</td>
                  <td className="py-3 pr-4 text-night-200">{formatARS(creator.totalGrossEarned)}</td>
                  <td className="py-3 pr-4 text-amber-300">{formatARS(creator.totalFeesPaid)}</td>
                  <td className="py-3 pr-4 text-aguante-300">{formatARS(creator.availableBalance)}</td>
                  <td className="py-3 text-night-300">{creator.isVerified ? "Sí" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
