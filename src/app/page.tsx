import Link from "next/link";

import CollectiveGoalCard from "@/components/CollectiveGoalCard";
import EarningsCalculator from "@/components/EarningsCalculator";
import LandingHeroClient from "@/components/LandingHeroClient";
import { listCreators, listGoals } from "@/lib/data";
import { formatARS, goalProgress } from "@/lib/format";
import { redactCreator } from "@/lib/privacy";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    title: "Creá tu perfil en 1 minuto",
    body: "Elegí tu nombre de usuario, contá lo que hacés y definí el valor por defecto de tu impulso (ej. $1.000 ARS).",
    emoji: "🚀",
  },
  {
    title: "Activá tus Metas Colectivas",
    body: "Fijá objetivos con barra de progreso pública: micrófonos nuevos, instrumentos, grabaciones de streaming o talleres.",
    emoji: "🎯",
  },
  {
    title: "Cobrá por Mercado Pago",
    body: "Tus seguidores no necesitan registrarse para donar. Pagan al instante con dinero en cuenta, débito o transferencia.",
    emoji: "💳",
  },
  {
    title: "Retirá a tu Banco o CVU",
    body: "Aguante retiene solo el 5% de comisión fija. Retirá tus fondos acumulados a cualquier CBU, Alias o cuenta bancaria.",
    emoji: "🏦",
  },
];

const FAQ = [
  {
    question: "¿Cómo funciona la comisión del 5% de Aguante?",
    answer:
      "Por cada aporte que recibís, Aguante retiene automáticamente el 5% fijo y acredita el 95% neto restante de forma inmediata a tu balance disponible. No hay cargos fijos mensuales ni costos por mantener tu perfil abierto.",
  },
  {
    question: "¿Mis seguidores tienen que crearse una cuenta para hacerte el aguante?",
    answer:
      "¡No! Cualquier persona puede entrar a tu enlace público (ej. aguante.ar/mateo_musica), elegir cuántos impulsos enviarte, dejarte un mensaje y pagar por Mercado Pago con dinero en cuenta, débito o transferencia sin tener que registrarse.",
  },
  {
    question: "¿Cómo retiro mis fondos acumulados en Argentina?",
    answer:
      "Desde tu Panel de Creador podés hacer clic en \"Solicitar Retiro\" en cualquier momento (monto mínimo $1.000 ARS). Ingresás tu CBU, CVU o Alias de Mercado Pago / Banco y se procesa tu transferencia en Pesos Argentinos sin retenciones cambiarias extranjeras.",
  },
  {
    question: "¿Puedo elegir cuánto vale mi impulso?",
    answer:
      "Sí. Vos definís el precio base de tu impulso (por ejemplo $1.000, $1.500 o $2.000 ARS). Tus seguidores pueden enviarte 1, 3, 5, 10 o la cantidad que deseen, y el sistema calculará el total en Pesos Argentinos al instante.",
  },
];

export default async function HomePage() {
  const [creators, goals] = await Promise.all([listCreators(), listGoals()]);
  const featured = creators.slice(0, 4).map((creator) => redactCreator(creator));
  const exampleGoal = goals.find((goal) => goal.status === "active") ?? goals[0] ?? null;

  return (
    <>
      <LandingHeroClient />

      <section className="shell pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="section-title">Creadores destacados en Aguante</h2>
            <p className="muted mt-2">
              Apoyá proyectos independientes argentinos con micro-aportes en Pesos (ARS).
            </p>
          </div>
          <Link href="/explorar" className="btn-ghost btn-sm">
            Ver todos los creadores
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((creator) => {
            const goal = creator.activeGoal;
            const progress = goal
              ? goalProgress(Number(goal.currentAmount), Number(goal.targetAmount))
              : 0;

            return (
              <article key={creator.id} className="card card-hover flex flex-col">
                {creator.avatarUrl ? (
                  <img
                    src={creator.avatarUrl}
                    alt={creator.displayName}
                    className="h-24 w-24 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full bg-night-800" aria-hidden />
                )}

                <h3 className="mt-4 text-base font-bold text-night-50">{creator.displayName}</h3>
                <p className="text-xs text-night-400">@{creator.username}</p>
                <p className="mt-2 text-xs text-night-300">{creator.category}</p>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-night-300">
                  {creator.bio}
                </p>

                {goal ? (
                  <div className="mt-4 rounded-xl border border-night-800 bg-night-950/60 p-3">
                    <p className="text-xs font-semibold text-aguante-200">
                      🎯 {goal.title}
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-night-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-aguante-400 to-aguante-600"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[0.7rem] text-night-400">{progress}%</p>
                  </div>
                ) : null}

                <p className="mt-4 text-sm text-night-200">
                  1 Impulso = <strong className="text-aguante-300">{formatARS(creator.impulsePrice)}</strong>
                </p>

                <Link href={`/${creator.username}`} className="btn-primary btn-sm mt-4 w-full">
                  Apoyar →
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-y border-night-800/70 bg-night-900/30 py-16">
        <div className="shell">
          <p className="text-sm font-semibold uppercase tracking-wider text-aguante-300">
            Simple y Directo
          </p>
          <h2 className="section-title mt-2">¿Cómo funciona Aguante?</h2>
          <p className="muted mt-3 max-w-2xl">
            Pensado específicamente para la realidad argentina, sin complicaciones burocráticas.
          </p>

          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="card">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-aguante-500/15 text-sm font-black text-aguante-300">
                    {index + 1}
                  </span>
                  <span aria-hidden className="text-lg">
                    {step.emoji}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-night-50">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-night-300">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="metas" className="shell py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-aguante-300">
              Metas Colectivas
            </p>
            <h2 className="section-title mt-2">
              Convertí el apoyo individual en grandes proyectos de comunidad
            </h2>
            <p className="muted mt-4">
              Las metas colectivas muestran una barra de progreso transparente en Pesos Argentinos
              (ARS). Cuando tus donantes ven que falta poco para llegar a los $50.000 o $150.000
              ARS para tu nuevo equipo, se motivan a enviar impulsos extras para desbloquear la meta.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-night-300">
              <li className="flex items-start gap-3">
                <span aria-hidden>📈</span>
                Progreso actualizado en tiempo real con cada donación confirmada.
              </li>
              <li className="flex items-start gap-3">
                <span aria-hidden>📝</span>
                Descripción clara de compromisos o recompensas para los donantes.
              </li>
              <li className="flex items-start gap-3">
                <span aria-hidden>🎉</span>
                Celebración comunitaria cuando se completa el 100%.
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-night-400">
              Ejemplo Real de Meta
            </p>
            {exampleGoal ? (
              <CollectiveGoalCard goal={exampleGoal} />
            ) : (
              <div className="card text-sm text-night-400">
                Todavía no hay metas colectivas cargadas.
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="shell pb-16">
        <div className="card">
          <p className="text-sm font-semibold uppercase tracking-wider text-aguante-300">
            Calculadora de Ingresos Aguante
          </p>
          <h2 className="section-title mt-2">¿Cuánto podés recaudar con tu comunidad?</h2>
          <p className="muted mt-2">
            Comisión fija del <strong className="text-night-100">5%</strong>. Sin tarifas ocultas,
            sin conversiones a dólares forzadas.
          </p>

          <div className="mt-6">
            <EarningsCalculator />
          </div>
        </div>
      </section>

      <section id="faq" className="shell pb-20">
        <p className="text-sm font-semibold uppercase tracking-wider text-aguante-300">
          Preguntas Frecuentes
        </p>
        <h2 className="section-title mt-2">Todo lo que necesitás saber sobre Aguante</h2>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {FAQ.map((item) => (
            <details key={item.question} className="card group">
              <summary className="cursor-pointer list-none text-base font-bold text-night-50">
                <span className="mr-2 text-aguante-400">?</span>
                {item.question}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-night-300">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
