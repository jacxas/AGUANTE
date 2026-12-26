import { NextResponse } from "next/server";

import { exchangeCodeForToken, fetchMercadoUser } from "@/lib/oauth-mercado";
import { finishOAuthLogin } from "@/lib/oauth-finish";
import { clearOAuthState, getMercadoOAuthConfig, readOAuthState } from "@/lib/oauth-start";

export const dynamic = "force-dynamic";

/** Callback del OAuth de Mercado Libre. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const loginUrl = new URL("/login", request.url);

  if (error) {
    loginUrl.searchParams.set("error", "oauth_fallido");
    return NextResponse.redirect(loginUrl);
  }

  if (!code) {
    loginUrl.searchParams.set("error", "codigo_ausente");
    return NextResponse.redirect(loginUrl);
  }

  const config = getMercadoOAuthConfig("mercadolibre");
  const stored = await readOAuthState("mercadolibre");

  if (!config || !stored || stored.state !== state) {
    loginUrl.searchParams.set("error", "estado_invalido");
    return NextResponse.redirect(loginUrl);
  }

  await clearOAuthState("mercadolibre");

  try {
    const token = await exchangeCodeForToken("mercadolibre", {
      clientId: config.clientId,
      clientSecret: config.clientSecret,
      redirectUri: config.redirectUri,
      code,
      codeVerifier: stored.codeVerifier,
    });

    const profile = await fetchMercadoUser("mercadolibre", token.access_token);

    await finishOAuthLogin(
      "mercadolibre",
      profile,
      token.access_token,
      token.refresh_token,
      token.expires_in,
    );

    const target = new URL(stored.next || "/post-login", request.url);
    return NextResponse.redirect(target);
  } catch (oauthError) {
    console.error("GET /api/mercadolibre/callback", oauthError);
    loginUrl.searchParams.set("error", "oauth_fallido");
    return NextResponse.redirect(loginUrl);
  }
}
