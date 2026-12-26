"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { formatARS, goalProgress } from "@/lib/format";
import type { CreatorWithGoal } from "@/lib/types";

export default function ExploreCreatorsClient({
  creators,
}: {
  creators: CreatorWithGoal[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(creators.map((creator) => creator.category).filter(Boolean)));
    return ["Todos", ...unique];
  }, [creators]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return creators.filter((creator) => {
      const matchesCategory = category === "Todos" || creator.category === category;
      const matchesQuery =
        !needle ||
        creator.displayName.toLowerCase().includes(needle) ||
        creator.username.toLowerCase().includes(needle) ||
        creator.bio.toLowerCase().includes(needle) ||
        creator.category.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [creators, category, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre, usuario o rubro..."
          aria-label="Buscar creadores"
          className="input sm:max-w-sm"
        />

        <div className="flex flex-wrap gap-2">
          {categories.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setCategory(option)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                category === option
                  ? "border-aguante-500 bg-aguante-500/15 text-aguante-200"
                  : "border-night-700 text-night-300 hover:border-night-600"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-center text-night-400">
          No encontramos creadores con ese criterio. Probá con otro término.
        </p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((creator) => {
            const goal = creator.activeGoal;
            const progress = goal
              ? goalProgress(Number(goal.currentAmount), Number(goal.targetAmount))
              : 0;

            return (
              <article key={creator.id} className="card card-hover flex flex-col">
                <div className="flex items-center gap-3">
                  {creator.avatarUrl ? (
                    <img
                      src={creator.avatarUrl}
                      alt={creator.displayName}
                      className="h-14 w-14 rounded-full object-cover ring-2 ring-night-700"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-full bg-night-800" aria-hidden />
                  )}
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-night-50">
                      {creator.displayName}
                    </h2>
                    <p className="truncate text-xs text-night-400">@{creator.username}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="pill">{creator.category}</span>
                  <span className="pill-accent">⚡ {formatARS(creator.impulsePrice)}</span>
                  {creator.isVerified ? <span className="pill">✔ Verificado</span> : null}
                </div>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-night-300">
                  {creator.bio}
                </p>

                {goal ? (
                  <div className="mt-5 rounded-xl border border-night-800 bg-night-950/60 p-3">
                    <p className="truncate text-xs font-semibold text-night-100">{goal.title}</p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-night-800">
                      <div className="h-full rounded-full bg-gradient-to-r from-aguante-400 to-aguante-600" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[0.7rem] text-night-400">
                      <span>
                        {formatARS(goal.currentAmount)} · {progress}%
                      </span>
                      <span>Meta: {formatARS(goal.targetAmount)}</span>
                    </div>
                  </div>
                ) : null}

                <Link
                  href={`/${creator.username}`}
                  className="btn-ghost btn-sm mt-5 w-full"
                >
                  Ver Perfil &amp; Apoyar
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
