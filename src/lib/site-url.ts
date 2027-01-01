/**
 * URL pública del sitio.
 *
 * Se usa para los `back_urls` y el `notification_url` del checkout de Mercado
 * Pago, y como fallback para las URIs de callback del OAuth.
 *
 * - `NEXT_PUBLIC_SITE_URL` manda sobre todo (permite fijar el dominio a mano).
 * - En producción se usa el dominio del proyecto (`VERCEL_PROJECT_PRODUCTION_URL`),
 *   que es el que hay que registrar en la app de Mercado Pago / Mercado Libre.
 * - En preview se usa la URL del propio deployment (`VERCEL_URL`): si se usara
 *   el dominio de producción, el callback caería en otro dominio y la cookie
 *   de `state` no coincidiría.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}

/** Callback del OAuth de Mercado Pago para el entorno actual. */
export function getMercadoPagoRedirectUri(): string {
  return process.env.MERCADOPAGO_REDIRECT_URI?.trim() || `${getSiteUrl()}/api/mercadopago/callback`;
}

/** Callback del OAuth de Mercado Libre para el entorno actual. */
export function getMercadoLibreRedirectUri(): string {
  return (
    process.env.MERCADOLIBRE_REDIRECT_URI?.trim() ||
    `${getSiteUrl()}/api/mercadolibre/callback`
  );
}

/**
 * Endpoint que recibe las notificaciones de pago.
 *
 * Unlike the OAuth callback, the webhook must be reachable by Mercado Pago
 * without any Vercel authentication, so in a preview deployment it points to
 * the production domain (which shares the same database). It can be forced
 * with `MERCADOPAGO_WEBHOOK_URL`.
 */
export function getWebhookUrl(): string {
  const explicit = process.env.MERCADOPAGO_WEBHOOK_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/api/webhooks/mercadopago`;
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    // Preview: los webhooks de producción no están protegidos por el SSO de
    // Vercel y comparten la base de datos, así que el pago se acredita igual.
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/api/webhooks/mercadopago`;
  }

  return `${getSiteUrl()}/api/webhooks/mercadopago`;
}
