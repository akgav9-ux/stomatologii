import { NextResponse } from "next/server";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, createSession, verifyPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (typeof body.password !== "string" || !verifyPassword(body.password)) {
      return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, createSession(), {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: "lax", path: "/", maxAge: ADMIN_MAX_AGE,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Настройте ADMIN_PASSWORD и ADMIN_SESSION_SECRET в Layero" }, { status: 500 });
  }
}
