"use client";

import { useMemo, useState } from "react";

import CollectiveGoalCard from "@/components/CollectiveGoalCard";
import DonationWidget from "@/components/DonationWidget";
import QrCodeModal from "@/components/QrCodeModal";
import SupporterWall from "@/components/SupporterWall";
import { formatARS, formatNumber } from "@/lib/format";
import type { CreatorPublic, DonationPublic, GoalPublic } from "@/lib/types";

type SocialKey = "instagram" | "twitter" | "youtube" | "twitch";

const socials: { key: SocialKey; label: string; prefix: string }[] = [
  { key: "instagram", label: "Instagram", prefix: "https://instagram.com/" },
  { key: "twitter", label: "Twitter / X", prefix: "https://x.com/" },
  { key: "youtube", label: "YouTube", prefix: "https://youtube.com/@" },
  { key: "twitch", label: "Twitch", prefix: "https://twitch.tv/" },
];

export default function CreatorProfileClient({
  creator,
  goal,
  donations,
  demoMode = true,
  isOwner = false,
}: {
  creator: CreatorPublic;
  goal: GoalPublic | null;
  donations: DonationPublic[];
  demoMode?: boolean;
  isOwner?: boolean;
}) {
  const [qrOpen, setQrOpen] = useState(false);

  const totalImpulses = useMemo(
    () => donations.reduce((acc, donation) => acc + Number(donation.impulseCount), 0),
    [donations],
  );

  const podium = useMemo(() => {
    const totals = new Map<string, { name: string; impulses: number; amount: number }>();

    for (const donation of donations) {
      const key = donation.isAnonymous ? "Anónimo" : donation.donorName;
      const current = totals.get(key) ?? { name: key, impulses: 0, amount: 0 };
      current.impulses += Number(donation.impulseCount);
      current.amount += Number(donation.grossAmount);
      totals.set(key, current);
    }

    return Array.from(totals.values()).sort((a, b) => b.impulses - a.impulses).slice(0, 3);
  }, [donations]);

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <>
      <section className="relative">
        {creator.bannerUrl ? (
          <img
            src={creator.bannerUrl}
            alt={`Banner de ${creator.displayName}`}
            className="h-48 w-full object-cover sm:h-64"
          />
        ) : (
          <div className="h-48 w-full bg-night-900 sm:h-64" aria-hidden />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/60 to-transparent"
        />
      </section>

      <div className="shell -mt-16 pb-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-end gap-4">
              {creator.avatarUrl ? (
                <img
                  src={creator.avatarUrl}
                  alt={creator.displayName}
                  className="h-24 w-24 rounded-full object-cover ring-4 ring-night-950 sm:h-28 sm:w-28"
                />
              ) : null}

              <div className="pb-1">
                <p className="pill">{creator.category}</p>
                <h1 className="mt-2 text-2xl font-black tracking-tight text-night-50 sm:text-3xl">
                  {creator.displayName}
                </h1>
                <p className="text-sm text-night-300">
                  @{creator.username} · Aguante 🇦🇷
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-night-200">{creator.bio}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {socials
                .filter((social) => Boolean(creator[social.key]))
                .map((social) => (
                  <a
                    key={social.key}
                    href={`${social.prefix}${creator[social.key]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="pill transition hover:border-aguante-400 hover:text-aguante-300"
                    title={social.label}
                  >
                    {social.label}
                  </a>
                ))}
              {creator.website ? (
                <a
                  href={creator.website}
                  target="_blank"
                  rel="noreferrer"
                  className="pill transition hover:border-aguante-400 hover:text-aguante-300"
                  title="Sitio Web"
                >
                  Sitio Web
                </a>
              ) : null}
            </div>
          </div>

          <div className="grid w-full grid-cols-3 gap-3 lg:w-80">
            <div className="stat">
              <p className="stat-label">Total Recaudado</p>
              <p className="stat-value text-base">{formatARS(creator.totalGrossEarned)}</p>
            </div>
            <div className="stat">
              <p className="stat-label">Impulsos Recibidos</p>
              <p className="stat-value">⚡ {formatNumber(totalImpulses)}</p>
            </div>
            <div className="stat">
              <p className="stat-label">Comisión Aguante</p>
              <p className="stat-value text-base">5% fija</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-10">
            {goal ? (
              <section>
                <h2 className="section-title">Meta Colectiva</h2>
                <div className="mt-4">
                  <CollectiveGoalCard goal={goal} />
                </div>
              </section>
            ) : null}

            {podium.length > 0 ? (
              <section>
                <h2 className="section-title">Podio · Top Impulsores</h2>
                <p className="mt-1 text-sm text-night-400">Ranking histórico</p>
                <ul className="mt-4 space-y-2">
                  {podium.map((supporter, index) => (
                    <li key={supporter.name} className="flex items-center justify-between rounded-xl border border-night-800 bg-night-950/60 px-4 py-3">
                      <span className="font-semibold text-night-50">
                        {medals[index]} {supporter.name}
                      </span>
                      <span className="text-sm text-night-300">⚡ {supporter.impulses}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <SupporterWall donations={donations} totalImpulses={totalImpulses} />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            <DonationWidget creator={creator} demoMode={demoMode} />

            <div className="card">
              <h3 className="text-sm font-bold text-night-50">Cobrás directo a tu cuenta</h3>
              <p className="mt-2 text-xs leading-relaxed text-night-300">
                Retirás a tu CBU, CVU o alias de Mercado Pago. Aguante retiene solo el 5% de comisión
                fija.
              </p>
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="btn-ghost btn-sm mt-4 w-full"
                >
                  Ver datos de cobro
                </button>
              ) : (
                <p className="mt-4 rounded-xl border border-night-800 bg-night-950/60 p-3 text-xs text-night-400">
                  Los datos de cobro son privados: sólo el creador los ve desde su panel.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>

      <QrCodeModal creator={creator} open={qrOpen} onClose={() => setQrOpen(false)} />
    </>
  );
}
