import { NextResponse } from "next/server";

import { listCreators } from "@/lib/data";
import { redactCreator } from "@/lib/privacy";

export const dynamic = "force-dynamic";

/**
 * Lista pública de creadores con su meta colectiva activa.
 *
 * Los datos de cobro (CBU/CVU, alias, banco, CUIT, titular) y el email del
 * creador no se exponen: para eso hay que iniciar sesión con esa cuenta.
 */
export async function GET() {
  const creators = await listCreators();

  return NextResponse.json({
    success: true,
    creators: creators.map((creator) => ({
      ...redactCreator(creator),
      activeGoal: creator.activeGoal,
    })),
  });
}
