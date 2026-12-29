import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getMongoClient } from "@/lib/mongodb";

export const SESSION_COOKIE = "csro-admin-auth";
export const SESSION_SECONDS = 3600;
export const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
async function sessions() {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB ?? "csro").collection("adminSessions");
}
export function equalCredentials(a: string, b: string) {
  return timingSafeEqual(Buffer.from(digest(a), "hex"), Buffer.from(digest(b), "hex"));
}
export async function createAdminSession() {
  const token = randomBytes(32).toString("hex");
  const collection = await sessions();
  await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await collection.insertOne({ tokenHash: digest(token), expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000) });
  return token;
}
export async function isAdminSession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return false;
  const collection = await sessions();
  return Boolean(await collection.findOne({ tokenHash: digest(token), expiresAt: { $gt: new Date() } }));
}
export async function revokeAdminSession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    await (await sessions()).deleteOne({ tokenHash: digest(token) });
  }
}
export async function requireAdmin() {
  try {
    if (await isAdminSession()) return null;
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  } catch {
    return NextResponse.json({ message: "Service unavailable" }, { status: 503 });
  }
}
