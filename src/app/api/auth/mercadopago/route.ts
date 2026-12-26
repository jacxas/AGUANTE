import { NextResponse } from "next/server";

import { buildOAuthStartUrl, getMercadoOAuthConfig } from "@/lib/oauth-start";

export const dynamic = "force-dynamic";

/** Inicio del OAuth de Mercado Pago. */
export async function GET(request: Request) {
  const config = getMercadoOAuthConfig("mercadopago");
  if (!config) {
    const url = new URL("/login", request.url);
    url.searchParams.set("error", "mercadopago_no_configurado");
    return NextResponse.redirect(url);
  }

  const next = new URL(request.url).searchParams.get("next") || "/post-login";
  const authorizeUrl = await buildOAuthStartUrl(config, next);
  return NextResponse.redirect(authorizeUrl);
}
