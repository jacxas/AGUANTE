import { formatARS, goalProgress } from "@/lib/format";
import type { GoalPublic } from "@/lib/types";

export default function CollectiveGoalCard({ goal }: { goal: GoalPublic }) {
  const progress = goalProgress(Number(goal.currentAmount), Number(goal.targetAmount));
  const completed = goal.status === "completed" || progress >= 100;
  const missing = Math.max(0, Number(goal.targetAmount) - Number(goal.currentAmount));

  return (
    <article className="card card-hover">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`pill ${completed ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-aguante-500/40 bg-aguante-500/10 text-aguante-200"}`}
        >
          {completed ? "Meta completada" : `En curso (${progress}%)`}
        </span>
        <span className="pill">🎯 Meta colectiva</span>
      </div>

      <h3 className="mt-4 text-lg font-bold text-night-50">{goal.title}</h3>
      {goal.description ? (
        <p className="mt-2 text-sm leading-relaxed text-night-300">{goal.description}</p>
      ) : null}

      <div className="mt-5">
        <div className="mb-2 flex items-baseline justify-between text-sm">
          <span className="font-bold text-night-50">{formatARS(goal.currentAmount)}</span>
          <span className="text-night-400">Meta: {formatARS(goal.targetAmount)}</span>
        </div>
        <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-night-400">
          <span>{progress}%</span>
          {!completed ? (
            <span>
              Faltan <strong className="text-aguante-300">{formatARS(missing)}</strong> para completar
              el objetivo
            </span>
          ) : (
            <span>¡Objetivo alcanzado! 🎉</span>
          )}
        </div>
      </div>
    </article>
  );
}
