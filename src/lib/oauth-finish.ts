import { hasTable, insertRow, runUpdate, selectByField } from "@/db";
import { setSession } from "@/lib/auth";
import { mercadoDisplayName, type MercadoUserInfo } from "@/lib/oauth-mercado";
import type { MercadoProvider } from "@/lib/oauth-start";

interface OAuthUserRow {
  id: number;
  email: string;
  name: string;
  provider: string;
  avatarUrl: string;
  mpUserId: string | null;
  mlUserId: string | null;
  mpRefreshToken: string | null;
}

/**
 * Crea (o actualiza) el usuario a partir del perfil de Mercado Pago / Mercado Libre
 * y abre la sesión. Devuelve el id del usuario.
 */
export async function finishOAuthLogin(
  provider: MercadoProvider,
  profile: MercadoUserInfo,
  accessToken: string,
  refreshToken?: string,
  expiresIn?: number,
): Promise<number> {
  if (!(await hasTable("users"))) {
    throw new Error("La tabla de usuarios no está disponible en la base");
  }

  const email = profile.email?.trim().toLowerCase() || null;
  const externalId = String(profile.id);
  const idField = provider === "mercadopago" ? "mpUserId" : "mlUserId";

  const displayName = mercadoDisplayName(profile);
  const avatarUrl = profile.picture?.url ?? "";
  const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000) : null;

  const byExternal = await selectByField<OAuthUserRow>("users", { [idField]: externalId });
  let userId: number | null = byExternal[0]?.id ?? null;

  if (userId) {
    await runUpdate(
      "users",
      {
        name: displayName,
        avatarUrl,
        mpAccessToken: accessToken,
        mpRefreshToken: refreshToken ?? byExternal[0].mpRefreshToken ?? null,
        mpExpiresAt: expiresAt,
        updatedAt: new Date(),
      },
      { id: userId },
    );
  } else {
    const byEmail = email
      ? await selectByField<OAuthUserRow>("users", { email })
      : [];

    if (byEmail[0]) {
      userId = byEmail[0].id;
      await runUpdate(
        "users",
        {
          name: displayName,
          avatarUrl,
          provider,
          mpAccessToken: accessToken,
          mpRefreshToken: refreshToken ?? null,
          mpExpiresAt: expiresAt,
          [idField]: externalId,
          updatedAt: new Date(),
        },
        { id: userId },
      );
    } else {
      const inserted = await insertRow("users", {
        email: email ?? `${provider}-${externalId}@aguante.local`,
        name: displayName,
        provider,
        avatarUrl,
        mpAccessToken: accessToken,
        mpRefreshToken: refreshToken ?? null,
        mpExpiresAt: expiresAt,
        [idField]: externalId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      userId = Number((inserted[0] as { id?: number }).id ?? 0) || null;
    }
  }

  if (!userId) {
    throw new Error("No se pudo guardar el usuario");
  }

  const creators = await selectByField<{ id: number }>("creators", { userId });

  await setSession({
    userId,
    email: email ?? "",
    name: displayName,
    provider,
    avatarUrl,
    creatorId: creators[0]?.id ?? null,
  });

  return userId;
}

/** Devuelve el creador asociado a un usuario (si ya tiene perfil). */
export async function getCreatorForUser(userId: number) {
  const creators = await selectByField<{ id: number }>("creators", { userId });
  return creators[0] ?? null;
}
