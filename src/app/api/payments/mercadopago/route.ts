import { NextResponse } from "next/server";

import { isDatabaseConfigured, selectRows } from "@/db";
import {
  createMercadoPagoPreference,
  getPreferenceCheckoutUrl,
  isMercadoPagoCheckoutConfigured,
} from "@/lib/oauth-mercado";
import type { CreatorPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Genera la preferencia de pago en Mercado Pago para un impulso. */
export async function POST(request: Request) {
  if (!isMercadoPagoCheckoutConfigured()) {
    return NextResponse.json(
      {
        success: false,
        demo: true,
        error:
          "Sin cuenta de Mercado Pago configurada, el pago corre en modo demostración (no se cobra dinero real).",
      },
      { status: 200 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, error: "Datos inválidos" }, { status: 400 });
  }

  const creatorUsername = String(body.creatorUsername ?? body.creator ?? "").trim();
  const impulseCount = Math.max(1, Math.round(Number(body.impulseCount ?? 1)));

  if (!creatorUsername) {
    return NextResponse.json(
      { success: false, error: "Falta el creador del impulso" },
      { status: 400 },
    );
  }

  try {
    let creator: CreatorPublic | null = null;
    if (isDatabaseConfigured()) {
      const creators = await selectRows<CreatorPublic>(
        (client) => client`select * from creators where username = ${creatorUsername} limit 1`,
      );
      creator = creators[0] ?? null;
    }

    const preference = await createMercadoPagoPreference({
      creatorUsername,
      creatorName: creator?.displayName ?? creatorUsername,
      donorName: String(body.donorName ?? ""),
      donorEmail: String(body.donorEmail ?? ""),
      impulseCount,
      unitPrice: Number(creator?.impulsePrice ?? body.unitPrice ?? 1000),
      donationId: Number(body.donationId ?? 0) || undefined,
    });

    return NextResponse.json({
      success: true,
      demo: false,
      preferenceId: preference?.id ?? null,
      checkoutUrl: preference ? getPreferenceCheckoutUrl(preference) : null,
    });
  } catch (error) {
    console.error("POST /api/payments/mercadopago", error);
    return NextResponse.json(
      { success: false, error: "No se pudo generar el checkout de Mercado Pago" },
      { status: 500 },
    );
  }
}
