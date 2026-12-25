import { NextResponse } from "next/server";

import { hasTable, isDatabaseConfigured, selectByField } from "@/db";
import { setSession, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

interface UserRow {
  id: number;
  email: string;
  name: string;
  passwordHash: string | null;
  provider: string;
  avatarUrl: string;
}

/** Ingreso con email y contraseña. */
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

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email || !password) {
    return NextResponse.json(
      { success: false, error: "Ingresá tu email y contraseña" },
      { status: 400 },
    );
  }

  try {
    if (!(await hasTable("users"))) {
      return NextResponse.json(
        { success: false, error: "El ingreso con email todavía no está disponible" },
        { status: 503 },
      );
    }

    const users = await selectByField<UserRow>("users", { email });
    const user = users[0];

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { success: false, error: "Email o contraseña incorrectos" },
        { status: 401 },
      );
    }

    const creators = await selectByField<{ id: number }>("creators", { userId: user.id });

    await setSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      provider: user.provider,
      avatarUrl: user.avatarUrl,
      creatorId: creators[0]?.id ?? null,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        provider: user.provider,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    console.error("POST /api/auth/login", error);
    return NextResponse.json(
      { success: false, error: "No se pudo iniciar sesión" },
      { status: 500 },
    );
  }
}
