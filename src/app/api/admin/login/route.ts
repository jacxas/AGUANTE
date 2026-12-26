import { NextResponse } from "next/server";

import { isAdminPasswordValid, setAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Alias de `/api/admin/check` (así figura en el árbol original del proyecto). */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, error: "Datos inválidos" }, { status: 400 });
  }

  const password = String(body.password ?? "");
  if (!password || !isAdminPasswordValid(password)) {
    return NextResponse.json(
      { success: false, error: "Contraseña incorrecta" },
      { status: 401 },
    );
  }

  await setAdminSession();
  return NextResponse.json({ success: true });
}
