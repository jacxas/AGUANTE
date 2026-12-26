import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Punto de retorno del OAuth: si hay sesión activa seguimos al panel del
 * creador (o a la home) y si no, de vuelta al login.
 */
export default async function PostLoginPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login?error=oauth_fallido");
  }

  if (session.creatorId) {
    redirect("/dashboard");
  }

  redirect("/crear-perfil");
}
