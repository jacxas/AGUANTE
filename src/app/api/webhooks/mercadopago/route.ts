import { NextResponse } from "next/server";

import { isDatabaseConfigured, selectByField } from "@/db";
import { creditDonation, revertDonation } from "@/lib/donation-credit";
import {
  fetchPayment,
  isApprovedStatus,
  isRefundedStatus,
  verifyWebhookSignature,
} from "@/lib/mercado-payments";
import type { DonationPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Webhook de Mercado Pago.
 *
 * Confirma (o revierte) el crédito del impulso según el estado del pago.
 *
 * El cuerpo del webhook no se toma como verdad: si hay token de aplicación se
 * consulta el pago en la API de Mercado Pago y mandan el `status` y el
 * `external_reference` que devuelve esa consulta. La firma `x-signature` se
 * verifica contra `WEBHOOK_SECRET` cuando está configurada.
 */
export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ received: false }, { status: 400 });
  }

  const data = (payload.data ?? payload) as Record<string, unknown>;
  const queryId = new URL(request.url).searchParams.get("data.id");
  const paymentId = String(data.id ?? queryId ?? payload.id ?? payload.payment_id ?? "");

  if (!paymentId) {
    return NextResponse.json({ received: false }, { status: 400 });
  }

  const signatureOk = verifyWebhookSignature(request.headers, paymentId);
  if (!signatureOk) {
    console.warn("Webhook de Mercado Pago con firma inválida", paymentId);
    return NextResponse.json({ received: false }, { status: 401 });
  }

  try {
    // Estado real según la API de Mercado Pago (fuente de verdad).
    const payment = await fetchPayment(paymentId);
    const status = String(
      payment?.status ?? data.status ?? payload.status ?? "",
    ).toLowerCase();

    const externalReference =
      String(payment?.external_reference ?? data.external_reference ?? payload.external_reference ?? "")
        .trim() || null;

    let donation: DonationPublic | undefined;

    if (externalReference && /^\d+$/.test(externalReference)) {
      const rows = await selectByField<DonationPublic>("donations", {
        id: Number(externalReference),
      });
      donation = rows[0];
    }

    if (!donation) {
      const rows = await selectByField<DonationPublic>("donations", { mpPaymentId: paymentId });
      donation = rows[0];
    }

    if (!donation) {
      return NextResponse.json({ received: true, matched: false }, { status: 200 });
    }

    if (isApprovedStatus(status)) {
      await creditDonation(donation.id, { paymentId });
    } else if (isRefundedStatus(status)) {
      await revertDonation(donation.id);
    }

    return NextResponse.json(
      { received: true, matched: true, status: status || null },
      { status: 200 },
    );
  } catch (error) {
    console.error("POST /api/webhooks/mercadopago", error);
    return NextResponse.json({ received: false }, { status: 500 });
  }
}
