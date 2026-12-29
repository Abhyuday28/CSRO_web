import { NextResponse } from "next/server";
import { createAdminSession, equalCredentials, SESSION_COOKIE, SESSION_SECONDS, cookieOptions } from "@/lib/admin-session";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body.phone !== "string" || typeof body.password !== "string" || body.phone.length > 100 || body.password.length > 1024) {
      return NextResponse.json({ error: "Invalid login request." }, { status: 400 });
    }
    const phone = process.env.ADMIN_PHONE?.trim();
    const password = process.env.ADMIN_PASSWORD?.trim();
    if (!phone || !password) return NextResponse.json({ error: "Login unavailable." }, { status: 503 });
    const phoneMatches = equalCredentials(body.phone.trim(), phone);
    const passwordMatches = equalCredentials(body.password.trim(), password);
    if (!phoneMatches || !passwordMatches) return NextResponse.json({ error: "Invalid admin credentials." }, { status: 401 });
    const token = await createAdminSession();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_SECONDS });
    return response;
  } catch {
    return NextResponse.json({ error: "Login unavailable." }, { status: 503 });
  }
}
