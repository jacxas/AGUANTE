import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Integración con la API de pagos de Mercado Pago.
 *
 * Cuando hay `MERCADOPAGO_ACCESS_TOKEN` (el token de la aplicación, no el del
 * usuario) se puede consultar el estado real de un pago. Es la fuente de
 * verdad: el cuerpo del webhook puede llegar manipulado o duplicado.
 */

/**
 * Base de la API de Mercado Pago.
 * Se puede pisar con `MERCADOPAGO_API_BASE_URL` para probar contra un mock
 * local (nunca en producción: el default es la API real).
 */
export function mercadoPagoApiBaseUrl(): string {
  return (process.env.MERCADOPAGO_API_BASE_URL?.trim() || "https://api.mercadopago.com").replace(
    /\/+$/,
    "",
  );
}

/**
 * Prefijo con el que se guarda el id de la preferencia de checkout en la
 * columna `mp_payment_id` mientras todavía no se conoce el id del pago.
 * Cuando el pago se confirma, la columna queda con el id numérico real.
 */
export const PREFERENCE_PREFIX = "PREF:";

export interface MercadoPayment {
  id: number;
  status: string;
  status_detail?: string | null;
  external_reference?: string | null;
  transaction_amount?: number | null;
}

export interface MercadoPreferencePayment {
  id: number;
  status?: string | null;
}

export interface MercadoPreference {
  id: string;
  init_point?: string | null;
  sandbox_init_point?: string | null;
  external_reference?: string | null;
  payments?: MercadoPreferencePayment[] | null;
}

/** ¿Hay token de aplicación para consultar pagos? */
export function isPaymentApiConfigured(): boolean {
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

/** ¿El token cargado es de prueba (sandbox) y no de producción? */
export function isTestAccessToken(): boolean {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN ?? "";
  return token.startsWith("TEST-");
}

function accessToken(): string | null {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  return token ? token : null;
}

/**
 * Consulta un pago en la API de Mercado Pago.
 * Devuelve `null` si no hay token configurado o si la API no responde.
 */
export async function fetchPayment(paymentId: string | number): Promise<MercadoPayment | null> {
  const token = accessToken();
  const id = String(paymentId ?? "").trim();
  if (!token || !id) return null;

  try {
    const response = await fetch(`${mercadoPagoApiBaseUrl()}/v1/payments/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("GET /v1/payments falló", response.status, await response.text());
      return null;
    }

    return (await response.json()) as MercadoPayment;
  } catch (error) {
    console.error("GET /v1/payments error", error);
    return null;
  }
}

/**
 * Consulta una preferencia de checkout. Sirve para encontrar el pago cuando
 * todavía no se conoce el `id` del pago (el deudor recién está pagando).
 */
export async function fetchPreference(preferenceId: string): Promise<MercadoPreference | null> {
  const token = accessToken();
  const id = String(preferenceId ?? "").trim();
  if (!token || !id) return null;

  try {
    const response = await fetch(`${mercadoPagoApiBaseUrl()}/checkout/preferences/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("GET /checkout/preferences falló", response.status, await response.text());
      return null;
    }

    return (await response.json()) as MercadoPreference;
  } catch (error) {
    console.error("GET /checkout/preferences error", error);
    return null;
  }
}

/**
 * Busca pagos por su `external_reference` (en Aguante, el id de la donación).
 */
export async function searchPaymentsByExternalReference(
  externalReference: string,
): Promise<MercadoPayment[]> {
  const token = accessToken();
  const reference = String(externalReference ?? "").trim();
  if (!token || !reference) return [];

  try {
    const url = `${mercadoPagoApiBaseUrl()}/v1/payments/search?external_reference=${encodeURIComponent(reference)}&limit=5`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("GET /v1/payments/search falló", response.status, await response.text());
      return [];
    }

    const payload = (await response.json()) as { results?: MercadoPayment[] };
    return Array.isArray(payload.results) ? payload.results : [];
  } catch (error) {
    console.error("GET /v1/payments/search error", error);
    return [];
  }
}

/**
 * Resuelve el pago asociado a una donación.
 *
 * Se intenta, en orden:
 *  1. el id de pago guardado en la donación (`mp_payment_id`);
 *  2. la preferencia de checkout guardada con el prefijo `PREF:`;
 *  3. la búsqueda por `external_reference` (el id de la donación).
 *
 * Devuelve `null` si no se encuentra ningún pago.
 */
export async function resolveDonationPayment(params: {
  mpPaymentId?: string | null;
  externalReference?: string | null;
}): Promise<MercadoPayment | null> {
  const stored = String(params.mpPaymentId ?? "").trim();

  if (/^\d+$/.test(stored)) {
    const payment = await fetchPayment(stored);
    if (payment) return payment;
  }

  if (stored.startsWith(PREFERENCE_PREFIX)) {
    const preferenceId = stored.slice(PREFERENCE_PREFIX.length).trim();
    const preference = await fetchPreference(preferenceId);
    const first = preference?.payments?.[0];
    if (preference && first?.id) {
      const payment = await fetchPayment(first.id);
      if (payment) return payment;
    }
  }

  const reference = String(params.externalReference ?? "").trim();
  if (reference) {
    const results = await searchPaymentsByExternalReference(reference);
    if (results[0]) return results[0];
  }

  return null;
}

/** Un pago está acreditado cuando Mercado Pago lo aprueba. */
export function isApprovedStatus(status: string | undefined | null): boolean {
  return ["approved", "authorized", "completed"].includes((status ?? "").toLowerCase());
}

/** Un pago fue devuelto o cancelado. */
export function isRefundedStatus(status: string | undefined | null): boolean {
  return ["cancelled", "canceled", "refunded", "charged_back", "reversed"].includes(
    (status ?? "").toLowerCase(),
  );
}

/**
 * Verifica la firma `x-signature` que manda Mercado Pago en los webhooks.
 *
 * El manifest que hay que hashear es:
 *   `id:{data.id};request-id:{x-request-id};ts:{ts};`
 * con el secret de la app de Mercado Pago (`WEBHOOK_SECRET`).
 * Si no está configurado, la verificación se omite (queda registrado en el log).
 */
export function verifyWebhookSignature(
  headers: { get(name: string): string | null },
  dataId: string,
): boolean {
  const secret = process.env.WEBHOOK_SECRET?.trim() || process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.warn(
      "WEBHOOK_SECRET no está configurado: no se verifica la firma del webhook de Mercado Pago.",
    );
    return true;
  }

  const signature = headers.get("x-signature");
  if (!signature) return false;

  const parts = Object.fromEntries(
    signature.split(",").map((chunk) => {
      const [key, value] = chunk.split("=");
      return [key?.trim() ?? "", value?.trim() ?? ""];
    }),
  );

  const { ts, v1 } = parts;
  const requestId = headers.get("x-request-id") ?? "";

  if (!ts || !v1) return false;

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const expected = createHmac("sha256", secret).update(manifest).digest("hex");

  const left = Buffer.from(expected);
  const right = Buffer.from(v1);
  if (left.length !== right.length) return false;

  return timingSafeEqual(left, right);
}
