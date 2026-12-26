import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";

export type MercadoProvider = "mercadopago" | "mercadolibre";

const AUTHORIZE_URLS: Record<MercadoProvider, string> = {
  mercadopago: "https://auth.mercadopago.com/authorization",
  mercadolibre: "https://auth.mercadolibre.com.ar/authorization",
};

const OAUTH_STATE_COOKIE = "aguante_oauth_state";

export interface MercadoOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  provider: MercadoProvider;
}

/**
 * Devuelve la configuración OAuth de Mercado Pago / Mercado Libre o null
 * cuando el sitio todavía no tiene credenciales cargadas.
 */
export function getMercadoOAuthConfig(provider: MercadoProvider): MercadoOAuthConfig | null {
  const clientId =
    provider === "mercadopago"
      ? process.env.MERCADOPAGO_CLIENT_ID
      : process.env.MERCADOLIBRE_CLIENT_ID;
  const clientSecret =
    provider === "mercadopago"
      ? process.env.MERCADOPAGO_CLIENT_SECRET
      : process.env.MERCADOLIBRE_CLIENT_SECRET;

  if (!clientId || !clientSecret) return null;

  const redirectUri =
    provider === "mercadopago"
      ? process.env.MERCADOPAGO_REDIRECT_URI ||
        `${getBaseUrl()}/api/mercadopago/callback`
      : process.env.MERCADOLIBRE_REDIRECT_URI ||
        `${getBaseUrl()}/api/mercadolibre/callback`;

  return { clientId, clientSecret, redirectUri, provider };
}

export function getBaseUrl(): string {
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

function sha256Base64Url(value: string): string {
  return createHash("sha256").update(value).digest("base64url");
}

/**
 * Genera la URL de autorización de Mercado Pago / Mercado Libre con PKCE
 * y deja el `state` + `code_verifier` en cookies httpOnly.
 */
export async function buildOAuthStartUrl(
  config: MercadoOAuthConfig,
  next: string,
): Promise<string> {
  const state = randomBytes(16).toString("hex");
  const codeVerifier = randomBytes(48).toString("base64url");
  const codeChallenge = sha256Base64Url(codeVerifier);

  const jar = await cookies();
  jar.set(`${OAUTH_STATE_COOKIE}_${config.provider}`, JSON.stringify({ state, codeVerifier, next }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  return `${AUTHORIZE_URLS[config.provider]}?${params.toString()}`;
}

export async function readOAuthState(
  provider: MercadoProvider,
): Promise<{ state: string; codeVerifier: string; next: string } | null> {
  const jar = await cookies();
  const raw = jar.get(`${OAUTH_STATE_COOKIE}_${provider}`)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as { state: string; codeVerifier: string; next: string };
  } catch {
    return null;
  }
}

export async function clearOAuthState(provider: MercadoProvider): Promise<void> {
  const jar = await cookies();
  jar.delete(`${OAUTH_STATE_COOKIE}_${provider}`);
}
