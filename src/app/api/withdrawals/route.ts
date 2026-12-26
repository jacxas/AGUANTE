import { NextResponse } from "next/server";

import { insertRow, isDatabaseConfigured, selectByField } from "@/db";
import { getSession, isAdmin } from "@/lib/auth";
import { MINIMUM_WITHDRAWAL } from "@/lib/constants";
import { redactWithdrawal } from "@/lib/privacy";
import type { WithdrawalPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Lista de retiros.
 *
 * Los retiros contienen datos bancarios: sólo se muestran al propio creador
 * o a la administración. Antes esta ruta era pública y exponía CBU, alias,
 * banco y titular de todos los creadores.
 */
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ success: true, withdrawals: [] });
  }

  const admin = await isAdmin();
  const session = await getSession();

  if (!admin && !session?.creatorId) {
    return NextResponse.json(
      { success: false, error: "Necesitás iniciar sesión para ver los retiros" },
      { status: 401 },
    );
  }

  try {
    const withdrawals = admin
      ? await selectByField<WithdrawalPublic>("withdrawals", {}, {
          orderBy: { field: "id", direction: "desc" },
        })
      : await selectByField<WithdrawalPublic>(
          "withdrawals",
          { creatorId: session!.creatorId },
          { orderBy: { field: "id", direction: "desc" } },
        );

    return NextResponse.json({
      success: true,
      withdrawals: withdrawals.map((withdrawal) => redactWithdrawal(withdrawal, true)),
    });
  } catch (error) {
    console.error("GET /api/withdrawals", error);
    return NextResponse.json(
      { success: false, error: "No se pudieron cargar los retiros" },
      { status: 500 },
    );
  }
}

/** Solicita un retiro. Mínimo $1.000 ARS y saldo disponible suficiente. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.creatorId) {
    return NextResponse.json(
      { success: false, error: "Necesitás tener un perfil para solicitar un retiro" },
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

  const amount = Math.round(Number(body.amount));
  const cbuCvu = String(body.cbuCvu ?? "").trim();
  const alias = String(body.alias ?? "").trim();
  const bankName = String(body.bankName ?? "").trim();
  const accountHolder = String(body.accountHolder ?? "").trim();
  const cuitCuil = String(body.cuitCuil ?? "").trim();

  if (!Number.isFinite(amount) || amount < MINIMUM_WITHDRAWAL) {
    return NextResponse.json(
      { success: false, error: "El retiro mínimo es de $1.000 ARS" },
      { status: 400 },
    );
  }

  if (!cbuCvu && !alias) {
    return NextResponse.json(
      { success: false, error: "Ingresá tu CBU/CVU o tu alias" },
      { status: 400 },
    );
  }

  if (!accountHolder) {
    return NextResponse.json(
      { success: false, error: "Ingresá el nombre del titular de la cuenta" },
      { status: 400 },
    );
  }

  try {
    const creators = await selectByField<{ availableBalance: number }>(
      "creators",
      { id: session.creatorId },
    );
    const balance = Number(creators[0]?.availableBalance ?? 0);

    if (amount > balance) {
      return NextResponse.json(
        { success: false, error: "El monto supera tu balance disponible" },
        { status: 400 },
      );
    }

    const inserted = await insertRow("withdrawals", {
      creatorId: session.creatorId,
      amount,
      cbuCvu,
      alias,
      bankName,
      accountHolder,
      cuitCuil,
      status: "pending",
      adminNote: "",
      transferReference: "",
      createdAt: new Date(),
      processedAt: null,
    });

    const withdrawalId = Number((inserted[0] as { id?: number }).id ?? 0);
    const withdrawals = await selectByField<WithdrawalPublic>("withdrawals", { id: withdrawalId });

    return NextResponse.json(
      { success: true, withdrawal: withdrawals[0] ? redactWithdrawal(withdrawals[0], true) : null },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/withdrawals", error);
    return NextResponse.json(
      { success: false, error: "No se pudo solicitar el retiro" },
      { status: 500 },
    );
  }
}
