import { NextResponse } from "next/server";

import { isAdminPasswordValid, setAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Verifica la contraseña de administración y abre la sesión de admin. */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, error: "Datos inválidos" }, { status: 400 });
  }

  const password = String(body.password ?? "");
  if (!password) {
    return NextResponse.json(
      { success: false, error: "Ingresá la contraseña" },
      { status: 400 },
    );
  }

  if (!isAdminPasswordValid(password)) {
    return NextResponse.json(
      { success: false, error: "Contraseña incorrecta" },
      { status: 401 },
    );
  }

  await setAdminSession();
  return NextResponse.json({ success: true });
}
