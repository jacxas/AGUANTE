import { NextResponse } from "next/server";

import { isDatabaseConfigured, selectByField } from "@/db";
import { getSession, isAdmin } from "@/lib/auth";
import { getCreatorDashboard } from "@/lib/data";
import type { CreatorPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Panel completo del creador: perfil, estadísticas, metas, donaciones y retiros.
 *
 * Sólo lo puede ver el propio creador (sesión iniciada) o la administración:
 * el panel expone emails de donantes y datos bancarios de los retiros.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: "La base de datos no está configurada" },
      { status: 503 },
    );
  }

  const { username } = await params;

  const creators = await selectByField<CreatorPublic>("creators", { username });
  const creator = creators[0];

  if (!creator) {
    return NextResponse.json(
      { success: false, error: "No encontramos ese perfil" },
      { status: 404 },
    );
  }

  const admin = await isAdmin();
  const session = await getSession();
  const isOwner = Number(session?.creatorId) === Number(creator.id);

  if (!admin && !isOwner) {
    return NextResponse.json(
      { success: false, error: "Necesitás iniciar sesión para ver este panel" },
      { status: 401 },
    );
  }

  try {
    const dashboard = await getCreatorDashboard(creator.id, true);

    return NextResponse.json({
      success: true,
      creator: dashboard.creator,
      stats: dashboard.stats,
      goals: dashboard.goals,
      donations: dashboard.donations,
      withdrawals: dashboard.withdrawals,
    });
  } catch (error) {
    console.error("GET /api/creators/[username]/dashboard", error);
    return NextResponse.json(
      { success: false, error: "No se pudo cargar el panel" },
      { status: 500 },
    );
  }
}
