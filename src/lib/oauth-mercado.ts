import type { MercadoProvider } from "@/lib/oauth-start";

const TOKEN_URLS: Record<MercadoProvider, string> = {
  mercadopago: "https://api.mercadopago.com/oauth/token",
  mercadolibre: "https://api.mercadolibre.com/oauth/token",
};

const USER_INFO_URLS: Record<MercadoProvider, string> = {
  mercadopago: "https://api.mercadopago.com/users/me",
  mercadolibre: "https://api.mercadolibre.com/users/me",
};

const PREFERENCES_URL = "https://api.mercadopago.com/checkout/preferences";

export interface MercadoTokenResponse {
  access_token: string;
  token_type?: string;
  expires_in?: number;
  refresh_token?: string;
  scope?: string;
  user_id?: number;
}

export interface MercadoUserInfo {
  id: number;
  nickname?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  picture?: { url?: string };
  site_id?: string;
}

export interface MercadoPreference {
  id: string;
  init_point: string;
  sandbox_init_point?: string;
  external_reference?: string;
}

async function postForm(url: string, body: Record<string, string>) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body).toString(),
  });

  const payload = (await response.json()) as MercadoTokenResponse & { error?: string; message?: string };
  if (!response.ok) {
    throw new Error(payload.message || payload.error || "No se pudo obtener el token de acceso");
  }
  return payload;
}

/** ¿Hay credenciales de Mercado Pago cargadas? */
export function isMercadoPagoConfigured(): boolean {
  return Boolean(process.env.MERCADOPAGO_CLIENT_ID && process.env.MERCADOPAGO_CLIENT_SECRET);
}

/** Access token de la aplicación (para el checkout, no es el del usuario). */
function appAccessToken(): string | null {
  return process.env.MERCADOPAGO_ACCESS_TOKEN ?? null;
}

/** Intercambia el `code` de autorización por un access token. */
export async function exchangeCodeForToken(
  provider: MercadoProvider,
  params: {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    code: string;
    codeVerifier: string;
  },
): Promise<MercadoTokenResponse> {
  return postForm(TOKEN_URLS[provider], {
    grant_type: "authorization_code",
    client_id: params.clientId,
    client_secret: params.clientSecret,
    redirect_uri: params.redirectUri,
    code: params.code,
    code_verifier: params.codeVerifier,
  });
}

/** Renueva el access token con el refresh token. */
export async function refreshAccessToken(
  provider: MercadoProvider,
  params: { clientId: string; clientSecret: string; refreshToken: string },
): Promise<MercadoTokenResponse> {
  return postForm(TOKEN_URLS[provider], {
    grant_type: "refresh_token",
    client_id: params.clientId,
    client_secret: params.clientSecret,
    refresh_token: params.refreshToken,
  });
}

/** Perfil del usuario de Mercado Pago / Mercado Libre. */
export async function fetchMercadoUser(
  provider: MercadoProvider,
  accessToken: string,
): Promise<MercadoUserInfo> {
  const response = await fetch(USER_INFO_URLS[provider], {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("No se pudo leer el perfil de Mercado Pago");
  }

  return (await response.json()) as MercadoUserInfo;
}

/**
 * Crea la preferencia de checkout de Mercado Pago para un impulso.
 * Devuelve null si la app todavía no tiene un access token de la aplicación.
 */
export async function createMercadoPagoPreference(params: {
  creatorUsername: string;
  creatorName: string;
  donorName: string;
  donorEmail: string;
  impulseCount: number;
  unitPrice: number;
  donationId?: number;
}): Promise<MercadoPreference | null> {
  const accessToken = appAccessToken();
  if (!accessToken) return null;

  const total = params.impulseCount * params.unitPrice;

  const response = await fetch(PREFERENCES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [
        {
          title: `Impulso para ${params.creatorName}`,
          description: `Aguante · ${params.impulseCount} impulso(s) para @${params.creatorUsername}`,
          quantity: 1,
          currency_id: "ARS",
          unit_price: total,
        },
      ],
      payer: {
        name: params.donorName || "Aguante",
        email: params.donorEmail || undefined,
      },
      external_reference: params.donationId ? String(params.donationId) : undefined,
      back_urls: {
        success: process.env.NEXT_PUBLIC_SITE_URL
          ? `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?donacion=ok`
          : undefined,
        pending: process.env.NEXT_PUBLIC_SITE_URL
          ? `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?donacion=pendiente`
          : undefined,
        failure: process.env.NEXT_PUBLIC_SITE_URL
          ? `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?donacion=fallida`
          : undefined,
      },
      auto_return: "approved",
      notification_url: process.env.NEXT_PUBLIC_SITE_URL
        ? `${process.env.NEXT_PUBLIC_SITE_URL}/api/webhooks/mercadopago`
        : undefined,
    }),
  });

  if (!response.ok) {
    const payload = (await response.json()) as { message?: string; error?: string };
    throw new Error(payload.message || payload.error || "Mercado Pago rechazó la preferencia");
  }

  return (await response.json()) as MercadoPreference;
}

/** Nombre legible a partir del perfil de Mercado. */
export function mercadoDisplayName(user: MercadoUserInfo): string {
  const full = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  if (full) return full;
  if (user.nickname) return user.nickname;
  return `Mercado ${providerLabel(user.site_id)}`;
}

function providerLabel(siteId?: string): string {
  switch (siteId) {
    case "MLA":
      return "Libre";
    case "MLM":
      return "Pago";
    default:
      return "Pago";
  }
}
