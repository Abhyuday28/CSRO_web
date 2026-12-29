import { NextResponse } from "next/server";
import { SESSION_COOKIE, cookieOptions, revokeAdminSession } from "@/lib/admin-session";

export async function POST() {
  try {
    await revokeAdminSession();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return response;
  } catch {
    return NextResponse.json({ message: "Unable to log out. Please retry." }, { status: 503 });
  }
}
