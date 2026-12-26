import { NextResponse } from "next/server";

import {
  getSql,
  hasTable,
  insertRow,
  isDatabaseConfigured,
  runUpdate,
  selectRows,
} from "@/db";
import { hashPassword, setSession } from "@/lib/auth";
import { normalizeUsername } from "@/lib/format";

export const dynamic = "force-dynamic";

/**
 * Registro de un creador: crea el usuario (si corresponde) y su perfil público.
 * También sirve para crear el perfil de un usuario que yamogó con OAuth.
 */
export async function POST(request: Request) {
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

  const username = normalizeUsername(String(body.username ?? ""));
  const displayName = String(body.displayName ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const bio = String(body.bio ?? "").trim();
  const category = String(body.category ?? "").trim();
  const impulsePrice = Math.round(Number(body.impulsePrice ?? 1000));
  const password = String(body.password ?? "");

  if (!username || !displayName || !email) {
    return NextResponse.json(
      { success: false, error: "Completá usuario, nombre y email" },
      { status: 400 },
    );
  }

  if (!Number.isFinite(impulsePrice) || impulsePrice < 100) {
    return NextResponse.json(
      { success: false, error: "El valor del impulso debe ser de al menos $100 ARS" },
      { status: 400 },
    );
  }

  try {
    const sql = getSql();
    const existing = await selectRows<{ id: number }>(
      sql`select * from creators where username = ${username} limit 1`,
    );
    if (existing[0]) {
      return NextResponse.json(
        { success: false, error: "Ese nombre de usuario ya está en uso" },
        { status: 409 },
      );
    }

    let userId: number | null = null;

    if (await hasTable("users")) {
      const byEmail = await selectRows<{ id: number }>(
        sql`select * from users where email = ${email} limit 1`,
      );

      if (byEmail[0]) {
        userId = byEmail[0].id;
        if (password) {
          await runUpdate(
            "users",
            { passwordHash: hashPassword(password), updatedAt: new Date() },
            { id: userId },
          );
        }
      } else {
        const inserted = await insertRow("users", {
          email,
          name: displayName,
          passwordHash: password ? hashPassword(password) : null,
          provider: "email",
          avatarUrl: String(body.avatarUrl ?? ""),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        userId = Number((inserted[0] as { id?: number }).id ?? 0) || null;
      }
    }

    const insertedCreator = await insertRow("creators", {
      userId,
      username,
      displayName,
      email,
      bio,
      avatarUrl: String(body.avatarUrl ?? ""),
      bannerUrl: String(body.bannerUrl ?? ""),
      category,
      impulsePrice,
      impulseLabel: String(body.impulseLabel ?? "Impulso"),
      availableBalance: 0,
      totalGrossEarned: 0,
      totalFeesPaid: 0,
      cbuCvu: String(body.cbuCvu ?? ""),
      alias: String(body.alias ?? ""),
      bankName: String(body.bankName ?? ""),
      cuitCuil: String(body.cuitCuil ?? ""),
      accountHolder: String(body.accountHolder ?? ""),
      instagram: String(body.instagram ?? ""),
      twitter: String(body.twitter ?? ""),
      youtube: String(body.youtube ?? ""),
      twitch: String(body.twitch ?? ""),
      website: String(body.website ?? ""),
      isVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const creatorId = Number((insertedCreator[0] as { id?: number }).id ?? 0) || null;

    await setSession({
      userId,
      email,
      name: displayName,
      provider: "email",
      avatarUrl: String(body.avatarUrl ?? ""),
      creatorId,
    });

    return NextResponse.json(
      { success: true, creator: { id: creatorId, username, displayName } },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/register", error);
    return NextResponse.json(
      { success: false, error: "No se pudo crear el perfil" },
      { status: 500 },
    );
  }
}
