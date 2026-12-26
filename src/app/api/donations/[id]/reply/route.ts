import { NextResponse } from "next/server";

import { isDatabaseConfigured, runUpdate, selectByField } from "@/db";
import { getSession } from "@/lib/auth";
import type { DonationPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/** El creador responde un mensaje de un donante. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session?.creatorId) {
    return NextResponse.json(
      { success: false, error: "Necesitás iniciar sesión para responder" },
      { status: 401 },
    );
  }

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

  const reply = String(body.reply ?? body.creatorReply ?? "").trim().slice(0, 500);
  if (!reply) {
    return NextResponse.json({ success: false, error: "Escribí la respuesta" }, { status: 400 });
  }

  try {
    const { id } = await params;
    const donationId = Number(id);

    const donations = await selectByField<DonationPublic>("donations", { id: donationId });
    const donation = donations[0];

    if (!donation) {
      return NextResponse.json(
        { success: false, error: "No encontramos esa donación" },
        { status: 404 },
      );
    }

    if (Number(donation.creatorId) !== Number(session.creatorId)) {
      return NextResponse.json(
        { success: false, error: "Esa donación no es de tu perfil" },
        { status: 403 },
      );
    }

    await runUpdate("donations", { creatorReply: reply }, { id: donationId });

    const updated = await selectByField<DonationPublic>("donations", { id: donationId });
    return NextResponse.json({ success: true, donation: updated[0] ?? null });
  } catch (error) {
    console.error("POST /api/donations/[id]/reply", error);
    return NextResponse.json(
      { success: false, error: "No se pudo guardar la respuesta" },
      { status: 500 },
    );
  }
}
