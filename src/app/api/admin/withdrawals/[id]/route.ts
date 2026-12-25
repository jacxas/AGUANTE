import { NextResponse } from "next/server";

import { isDatabaseConfigured, runUpdate, selectByField } from "@/db";
import { isAdmin } from "@/lib/auth";
import type { WithdrawalPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Aprueba, rechaza o liquida un retiro (solo administración). */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { success: false, error: "Necesitás permisos de administración" },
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

  const status = String(body.status ?? "").toLowerCase();
  if (!["approved", "rejected", "pending"].includes(status)) {
    return NextResponse.json(
      { success: false, error: "Estado inválido (approved, rejected o pending)" },
      { status: 400 },
    );
  }

  try {
    const { id } = await params;
    const withdrawalId = Number(id);

    const withdrawals = await selectByField<WithdrawalPublic>("withdrawals", { id: withdrawalId });
    const withdrawal = withdrawals[0];

    if (!withdrawal) {
      return NextResponse.json(
        { success: false, error: "No encontramos ese retiro" },
        { status: 404 },
      );
    }

    await runUpdate(
      "withdrawals",
      {
        status,
        adminNote: String(body.adminNote ?? ""),
        transferReference: String(body.transferReference ?? ""),
        processedAt: status === "pending" ? null : new Date(),
      },
      { id: withdrawalId },
    );

    const updated = await selectByField<WithdrawalPublic>("withdrawals", { id: withdrawalId });
    return NextResponse.json({ success: true, withdrawal: updated[0] ?? null });
  } catch (error) {
    console.error("PATCH /api/admin/withdrawals/[id]", error);
    return NextResponse.json(
      { success: false, error: "No se pudo actualizar el retiro" },
      { status: 500 },
    );
  }
}
