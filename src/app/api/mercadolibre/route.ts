import { NextResponse } from "next/server";

import { buildOAuthStartUrl, getMercadoOAuthConfig } from "@/lib/oauth-start";

export const dynamic = "force-dynamic";

/**
 * Alias de `/api/auth/mercadolibre` (así figura en el árbol original del proyecto).
 */
export async function GET(request: Request) {
  const config = getMercadoOAuthConfig("mercadolibre");
  if (!config) {
    const url = new URL("/login", request.url);
    url.searchParams.set("error", "mercadolibre_no_configurado");
    return NextResponse.redirect(url);
  }

  const next = new URL(request.url).searchParams.get("next") || "/post-login";
  const authorizeUrl = await buildOAuthStartUrl(config, next);
  return NextResponse.redirect(authorizeUrl);
}
