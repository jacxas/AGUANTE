import { formatARS, formatRelativeTime, initials } from "@/lib/format";
import type { DonationPublic } from "@/lib/types";

export default function SupporterWall({
  donations,
  totalImpulses,
}: {
  donations: DonationPublic[];
  totalImpulses?: number;
}) {
  const impulses = totalImpulses ?? donations.reduce((acc, d) => acc + Number(d.impulseCount), 0);

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="section-title">Muro de la Comunidad</h2>
        <p className="text-sm text-night-400">
          {donations.length} impulsos recibidos (Total: {impulses} ⚡)
        </p>
      </div>

      {donations.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-night-700 p-6 text-center text-sm text-night-400">
          Todavía no hay impulsos. ¡Sé la primera persona de la comunidad en apoiar!
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {donations.map((donation) => {
            const displayName = donation.isAnonymous ? "Donante Anónimo" : donation.donorName;
            const avatar = donation.isAnonymous ? "🕶️" : initials(displayName);

            return (
              <li key={donation.id} className="card">
                <div className="flex items-start gap-4">
                  <div
                    aria-hidden
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night-800 text-sm font-bold text-aguante-300"
                  >
                    {avatar}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold text-night-50">{displayName}</p>
                      <p className="text-xs text-night-400">
                        {formatRelativeTime(donation.createdAt)} · vía {donation.paymentProvider}
                      </p>
                    </div>

                    <p className="mt-0.5 text-xs text-night-400">
                      {donation.impulseCount} impulsos ({formatARS(donation.grossAmount)})
                    </p>

                    {donation.message ? (
                      <p className="mt-3 text-sm italic leading-relaxed text-night-200">
                        “{donation.message}”
                      </p>
                    ) : null}

                    {donation.creatorReply ? (
                      <div className="mt-3 rounded-lg border-l-2 border-aguante-500/60 bg-night-950/60 px-3 py-2">
                        <p className="text-xs font-semibold text-aguante-300">
                          Respuesta de {donation.donorName === "Anónimo" ? "el creador" : "el creador"}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-night-200">
                          {donation.creatorReply}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
