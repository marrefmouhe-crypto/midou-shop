import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { wilayas } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(wilayas).orderBy(asc(wilayas.id));
  return NextResponse.json(rows);
}

export async function PUT(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json();
  const list: { id: number; homePrice: number; officePrice: number }[] = body.wilayas || [];
  for (const w of list) {
    await db.update(wilayas).set({ homePrice: Number(w.homePrice || 0), officePrice: Number(w.officePrice || 0) }).where(eq(wilayas.id, Number(w.id)));
  }
  return NextResponse.json({ ok: true });
}
