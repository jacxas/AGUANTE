import { NextResponse } from "next/server";

import { getSql, isDatabaseConfigured, selectRows } from "@/db";
import { creditDonation, revertDonation } from "@/lib/donation-credit";
import type { DonationPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Webhook de Mercado Pago. Confirma (o revierte) el crédito del impulso
 * según el estado del pago informado por Mercado Pago.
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
  const status = String(data.status ?? payload.status ?? "").toLowerCase();

  const externalReference =
    String(data.external_reference ?? payload.external_reference ?? "") || null;

  const paymentId = String(
    data.id ?? payload.id ?? data.payment_id ?? payload.payment_id ?? "",
  );

  if (!externalReference && !paymentId) {
    return NextResponse.json({ received: false }, { status: 400 });
  }

  try {
    const sql = getSql();

    const donations = externalReference
      ? await selectRows<DonationPublic>(
          sql`select * from donations where id = ${Number(externalReference)} limit 1`,
        )
      : await selectRows<DonationPublic>(
          sql`select * from donations where mp_payment_id = ${paymentId} limit 1`,
        );

    const donation = donations[0];
    if (!donation) {
      return NextResponse.json({ received: true, matched: false }, { status: 200 });
    }

    if (status === "approved" || status === "authorized" || status === "completed") {
      await creditDonation(donation.id);
    } else if (status === "cancelled" || status === "refunded" || status === "charged_back") {
      await revertDonation(donation.id);
    }

    return NextResponse.json({ received: true, matched: true }, { status: 200 });
  } catch (error) {
    console.error("POST /api/webhooks/mercadopago", error);
    return NextResponse.json({ received: false }, { status: 500 });
  }
}
