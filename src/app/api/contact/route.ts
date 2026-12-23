import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { isAdminRequest } from "@/lib/auth";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { name, phone, message } = await req.json();
  if (!name?.trim() || !message?.trim()) return NextResponse.json({ error: "املأ الاسم والرسالة" }, { status: 400 });
  await db.insert(contactMessages).values({ name: String(name).trim(), phone: String(phone || "").trim(), message: String(message).trim() });
  return NextResponse.json({ ok: true });
}
export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  return NextResponse.json(await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)));
}
