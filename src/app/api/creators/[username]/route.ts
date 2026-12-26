import { NextResponse } from "next/server";

import { findCreator, listCreatorDonations, listCreatorGoals } from "@/lib/data";
import { redactCreator } from "@/lib/privacy";

export const dynamic = "force-dynamic";

/**
 * Perfil público de un creador: datos del perfil, metas y muro de la
 * comunidad. Los datos de cobro y los emails de los donantes van redactados.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const creator = await findCreator(username);

  if (!creator) {
    return NextResponse.json(
      { success: false, error: "No encontramos ese perfil" },
      { status: 404 },
    );
  }

  const goals = await listCreatorGoals(creator.id);
  const donations = await listCreatorDonations(creator.id);

  const activeGoal =
    goals.find((goal) => goal.status === "active") ?? goals[0] ?? null;

  return NextResponse.json({
    success: true,
    creator: redactCreator(creator),
    goal: activeGoal,
    goals,
    donations,
  });
}
