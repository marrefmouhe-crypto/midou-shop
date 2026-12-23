import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const COOKIE = "ei_admin";

export function adminToken() {
  const pw = process.env.ADMIN_PASSWORD || "";
  if (!pw) return "";
  return createHmac("sha256", pw).update("ei-store-admin").digest("hex");
}

export function verifyPassword(input: string) {
  const pw = process.env.ADMIN_PASSWORD || "";
  if (!pw || !input) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(pw);
  if (a.length !== b.length) return false;
  try { return timingSafeEqual(a, b); } catch { return false; }
}

export function isAdminToken(token: string | undefined | null) {
  if (!token) return false;
  const expected = adminToken();
  if (!expected) return false;
  const a = Buffer.from(token); const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  try { return timingSafeEqual(a, b); } catch { return false; }
}

export async function isAdminServer() {
  const c = await cookies();
  return isAdminToken(c.get(COOKIE)?.value);
}

export function isAdminRequest(req: NextRequest) {
  return isAdminToken(req.cookies.get(COOKIE)?.value);
}
