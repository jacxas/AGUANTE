import { NextResponse } from "next/server";

import { getSql, insertRow, isDatabaseConfigured, selectRows } from "@/db";
import { getSession } from "@/lib/auth";
import type { GoalPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Lista de metas colectivas. */
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ success: true, goals: [] });
  }

  try {
    const sql = getSql();
    const goals = await selectRows<GoalPublic>(sql`select * from goals order by id asc`);
    return NextResponse.json({ success: true, goals });
  } catch (error) {
    console.error("GET /api/goals", error);
    return NextResponse.json(
      { success: false, error: "No se pudieron cargar las metas" },
      { status: 500 },
    );
  }
}

/** Crea una meta colectiva para el creador de la sesión. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.creatorId) {
    return NextResponse.json(
      { success: false, error: "Necesitás tener un perfil para crear una meta" },
      { status: 401 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, error: "Datos inválidos" }, { status: 400 });
  }

  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim();
  const targetAmount = Math.round(Number(body.targetAmount));

  if (!title || !Number.isFinite(targetAmount) || targetAmount <= 0) {
    return NextResponse.json(
      { success: false, error: "Completá el título y un monto objetivo válido" },
      { status: 400 },
    );
  }

  try {
    const sql = getSql();
    const rows = await insertRow("goals", {
      creatorId: session.creatorId,
      title,
      description,
      targetAmount,
      currentAmount: 0,
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const goal = await selectRows<GoalPublic>(sql`select * from goals where id = ${Number(
      (rows[0] as { id?: number }).id ?? 0,
    )}`);

    return NextResponse.json({ success: true, goal: goal[0] ?? null }, { status: 201 });
  } catch (error) {
    console.error("POST /api/goals", error);
    return NextResponse.json(
      { success: false, error: "No se pudo crear la meta" },
      { status: 500 },
    );
  }
}
