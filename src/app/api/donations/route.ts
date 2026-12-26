import { NextResponse } from "next/server";

import { insertRow, isDatabaseConfigured, selectByField } from "@/db";
import { computeFees, creditDonation } from "@/lib/donation-credit";
import { FEE_RATE_PERCENT, MAX_MESSAGE_LENGTH } from "@/lib/constants";
import { createMercadoPagoPreference, isMercadoPagoConfigured } from "@/lib/oauth-mercado";
import { redactDonation } from "@/lib/privacy";
import type { CreatorPublic, DonationPublic, GoalPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Donaciones de un creador (parámetro `creator`). */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("creator");

  if (!username) {
    return NextResponse.json(
      { success: false, error: "Indicá el creador (parámetro creator)" },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ success: true, donations: [] });
  }

  try {
    const creators = await selectByField<CreatorPublic>("creators", { username });
    if (!creators[0]) {
      return NextResponse.json(
        { success: false, error: "No encontramos ese creador" },
        { status: 404 },
      );
    }

    const donations = await selectByField<DonationPublic>(
      "donations",
      { creatorId: creators[0].id },
      { orderBy: { field: "createdAt", direction: "desc" } },
    );

    return NextResponse.json({
      success: true,
      donations: donations.map((donation) => redactDonation(donation)),
    });
  } catch (error) {
    console.error("GET /api/donations", error);
    return NextResponse.json(
      { success: false, error: "No se pudieron cargar las donaciones" },
      { status: 500 },
    );
  }
}

/**
 * Crea un impulso.
 *
 * - Con Mercado Pago configurado: genera la preferencia de pago y devuelve la URL
 *   de checkout; el crédito ocurre cuando el webhook confirma el pago.
 * - Sin Mercado Pago configurado: modo demostración, el impulso se acredita al toque.
 */
export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: "La base de datos no está configurada" },
      { status: 503 },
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
  const donorName = String(body.donorName ?? "").trim();
  const donorEmail = String(body.donorEmail ?? "").trim();
  const isAnonymous = Boolean(body.isAnonymous);
  const message = String(body.message ?? "").trim().slice(0, MAX_MESSAGE_LENGTH);

  if (!creatorUsername) {
    return NextResponse.json(
      { success: false, error: "Falta el creador del impulso" },
      { status: 400 },
    );
  }

  if (!isAnonymous && !donorName) {
    return NextResponse.json(
      { success: false, error: "Poné tu nombre o elegí donar en silencio" },
      { status: 400 },
    );
  }

  try {
    const creators = await selectByField<CreatorPublic>("creators", { username: creatorUsername });
    const creator = creators[0];

    if (!creator) {
      return NextResponse.json(
        { success: false, error: "No encontramos ese creador" },
        { status: 404 },
      );
    }

    const grossAmount = impulseCount * Number(creator.impulsePrice);
    const fees = computeFees(grossAmount);

    const activeGoals = await selectByField<GoalPublic>(
      "goals",
      { creatorId: creator.id, status: "active" },
      { orderBy: { field: "id", direction: "desc" }, limit: 1 },
    );
    const goalId = activeGoals[0] ? Number(activeGoals[0].id) : null;

    const demo = !isMercadoPagoConfigured();

    const inserted = await insertRow("donations", {
      creatorId: creator.id,
      goalId,
      donorName: isAnonymous ? "Anónimo" : donorName,
      donorEmail: isAnonymous ? "" : donorEmail,
      isAnonymous,
      impulseCount,
      impulseUnitPrice: Number(creator.impulsePrice),
      grossAmount: fees.grossAmount,
      feeRate: FEE_RATE_PERCENT,
      feeAmount: fees.feeAmount,
      netAmount: fees.netAmount,
      message,
      creatorReply: "",
      paymentProvider: "Mercado Pago",
      // El impulso arranca siempre "pendiente": se acredita cuando se
      // confirma el pago (webhook de Mercado Pago) o, en modo demostración,
      // en el mismo request.
      paymentStatus: "pending",
      mpPaymentId: demo ? `DEMO-${Date.now()}` : "",
      createdAt: new Date(),
    });

    const donationId = Number((inserted[0] as { id?: number }).id ?? 0);

    if (demo) {
      await creditDonation(donationId);
    }

    const donations = await selectByField<DonationPublic>("donations", { id: donationId });

    let checkoutUrl: string | null = null;
    if (!demo) {
      const preference = await createMercadoPagoPreference({
        creatorUsername: creator.username,
        creatorName: creator.displayName,
        donorName: isAnonymous ? "Anónimo" : donorName,
        donorEmail,
        impulseCount,
        unitPrice: Number(creator.impulsePrice),
        donationId,
      });
      checkoutUrl = preference?.init_point ?? null;
    }

    return NextResponse.json(
      {
        success: true,
        demo,
        donation: donations[0] ? redactDonation(donations[0]) : null,
        checkoutUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/donations", error);
    return NextResponse.json(
      { success: false, error: "No se pudo registrar el impulso" },
      { status: 500 },
    );
  }
}
