import { NextResponse } from "next/server";

import { isDatabaseConfigured, selectByField } from "@/db";
import { creditDonation, revertDonation } from "@/lib/donation-credit";
import {
  isApprovedStatus,
  isRefundedStatus,
  resolveDonationPayment,
} from "@/lib/mercado-payments";
import type { DonationPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Conciliación: el donante vuelve del checkout de Mercado Pago y el sitio
 * consulta el pago en la API para acreditarlo sin esperar al webhook.
 *
 * Es idempotente: si el impulso ya estaba acreditado no se vuelve a sumar.
 * No devuelve datos del donante: sólo el estado del pago.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: "La base de datos no está configurada" },
      { status: 503 },
    );
  }

  try {
    const { id } = await params;
    const donationId = Number(id);

    if (!Number.isInteger(donationId) || donationId <= 0) {
      return NextResponse.json({ success: false, error: "Impulso inválido" }, { status: 400 });
    }

    const donations = await selectByField<DonationPublic>("donations", { id: donationId });
    const donation = donations[0];

    if (!donation) {
      return NextResponse.json(
        { success: false, error: "No encontramos ese impulso" },
        { status: 404 },
      );
    }

    if (donation.paymentStatus === "completed") {
      return NextResponse.json({ success: true, status: "completed" });
    }

    const payment = await resolveDonationPayment({
      mpPaymentId: donation.mpPaymentId,
      externalReference: String(donation.id),
    });

    if (!payment) {
      return NextResponse.json({
        success: true,
        status: donation.paymentStatus,
        pending: donation.paymentStatus === "pending",
      });
    }

    // El pago tiene que ser el de este impulso: si vino con otra referencia
    // externa no se acredita nada.
    const reference = String(payment.external_reference ?? "").trim();
    if (reference && reference !== String(donation.id)) {
      return NextResponse.json({ success: true, status: donation.paymentStatus, pending: true });
    }

    const status = String(payment.status ?? "").toLowerCase();

    if (isApprovedStatus(status)) {
      await creditDonation(donation.id, { paymentId: String(payment.id) });
      return NextResponse.json({ success: true, status: "completed" });
    }

    if (isRefundedStatus(status)) {
      await revertDonation(donation.id);
      return NextResponse.json({ success: true, status: "refunded" });
    }

    return NextResponse.json({
      success: true,
      status: donation.paymentStatus,
      pending: donation.paymentStatus === "pending",
    });
  } catch (error) {
    console.error("POST /api/donations/[id]/sync", error);
    return NextResponse.json(
      { success: false, error: "No se pudo conciliar el impulso" },
      { status: 500 },
    );
  }
}
