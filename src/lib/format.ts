/** Helpers de formato — todo en español rioplatense y en pesos argentinos. */

const ARS_FORMATTER = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const PLAIN_FORMATTER = new Intl.NumberFormat("es-AR", {
  maximumFractionDigits: 0,
});

/** $ 1.500 ARS */
export function formatARS(value: number | string | null | undefined): string {
  const amount = toNumber(value);
  return `${ARS_FORMATTER.format(amount).replace(/\u00a0/g, " ")} ARS`;
}

/** 1.500 (sin símbolo) */
export function formatNumber(value: number | string | null | undefined): string {
  return PLAIN_FORMATTER.format(toNumber(value));
}

/** 63 % */
export function formatPercent(value: number): string {
  return `${Math.round(value)} %`;
}

/** Porcentaje de avance de una meta, acotado a 0-100. */
export function goalProgress(current: number, target: number): number {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((current / target) * 100)));
}

/** "hace 1 mes" / "hace 3 días" */
export function formatRelativeTime(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "recién";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `hace ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `hace ${days} ${days === 1 ? "día" : "días"}`;

  const months = Math.floor(days / 30);
  if (months < 12) return `hace ${months} ${months === 1 ? "mes" : "meses"}`;

  const years = Math.floor(months / 12);
  return `hace ${years} ${years === 1 ? "año" : "años"}`;
}

/** 25/11/2026 */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function toNumber(value: number | string | null | undefined): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** "Mateo Silveira" -> "MS" para los avatares de respaldo. */
export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Normaliza un usuario a un @handle sin espacios ni acentos raros. */
export function normalizeUsername(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 30);
}
