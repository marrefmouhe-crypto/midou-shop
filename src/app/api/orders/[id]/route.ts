import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";
const ALLOWED = ["new", "confirmed", "shipped", "delivered", "cancelled"];

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const { id } = await params;
  const { status } = await req.json();
  if (!ALLOWED.includes(status)) return NextResponse.json({ error: "حالة غير صالحة" }, { status: 400 });
  await db.update(orders).set({ status }).where(eq(orders.id, id));
  return NextResponse.json({ ok: true });
}
