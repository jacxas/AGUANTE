import { NextResponse } from "next/server";

import { isDatabaseConfigured, selectByField } from "@/db";
import { getSessionUser } from "@/lib/auth";
import type { CreatorPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Estado de la sesión actual.
 *
 * Además del usuario, devuelve el perfil de creador asociado (para que el
 * front sepa si tiene un panel) y el flag de administración.
 */
export async function GET() {
  const user = await getSessionUser();

  let creator: { id: number; username: string; displayName: string } | null = null;

  if (user && isDatabaseConfigured()) {
    try {
      const creators = await selectByField<CreatorPublic>("creators", { userId: user.id });
      const found = creators[0];
      if (found) {
        creator = {
          id: Number(found.id),
          username: found.username,
          displayName: found.displayName,
        };
      }
    } catch (error) {
      console.error("GET /api/auth/me", error);
    }
  }

  return NextResponse.json({ success: true, user, creator });
}
