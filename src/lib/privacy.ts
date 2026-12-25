import type { CreatorPublic, DonationPublic, WithdrawalPublic } from "@/lib/types";

/**
 * Privacidad de los datos que la app expone.
 *
 * La versión original de Aguante publicaba sin filtro los emails de los
 * donantes, los datos bancarios de los creadores y los retiros completos
 * desde endpoints abiertos. Acá esos datos se redactan siempre que la
 * petición no venga de su propio dueño (creador) o de la administración.
 */

/** Campos de cobro / contacto que nunca salen hacia afuera. */
export const CREATOR_PRIVATE_FIELDS = [
  "email",
  "cbuCvu",
  "alias",
  "bankName",
  "cuitCuil",
  "accountHolder",
] as const;

/** Datos de un creador tal como se pueden ver públicamente. */
export type PublicCreator = Omit<CreatorPublic, (typeof CREATOR_PRIVATE_FIELDS)[number]> &
  Partial<Pick<CreatorPublic, (typeof CREATOR_PRIVATE_FIELDS)[number]>>;

/**
 * Redacta los datos sensibles de un creador.
 * Cuando `reveal` es true (el propio creador o la administración) los keeps.
 */
export function redactCreator<T extends CreatorPublic>(
  creator: T,
  reveal = false,
): T {
  if (reveal) return creator;

  const output = { ...creator };
  for (const field of CREATOR_PRIVATE_FIELDS) {
    output[field] = "" as never;
  }
  return output;
}

/** El email del donante nunca se publica en el muro de la comunidad. */
export function redactDonation<T extends DonationPublic>(donation: T, reveal = false): T {
  if (reveal) return donation;
  return { ...donation, donorEmail: "" };
}

/** Los datos bancarios de un retiro tampoco son públicos. */
export function redactWithdrawal<T extends WithdrawalPublic>(
  withdrawal: T,
  reveal = false,
): T {
  if (reveal) return withdrawal;

  return {
    ...withdrawal,
    cbuCvu: "",
    alias: "",
    bankName: "",
    accountHolder: "",
    cuitCuil: "",
    adminNote: "",
    transferReference: "",
  };
}

/** Oculta el email pero conserva un hint para identificar al donante. */
export function maskEmail(email: string): string {
  if (!email) return "";
  const [local, domain] = email.split("@");
  if (!local || !domain) return "";
  const visible = local.slice(0, 1);
  return `${visible}${"*".repeat(Math.max(2, local.length - 1))}@${domain}`;
}
