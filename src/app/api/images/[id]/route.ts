import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { productImages } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [img] = await db.select().from(productImages).where(eq(productImages.id, id)).limit(1);
  if (!img) return new NextResponse("not found", { status: 404 });
  const buf = Buffer.from(img.data, "base64");
  return new NextResponse(buf, { headers: { "Content-Type": img.mime || "image/jpeg", "Cache-Control": "public, max-age=86400" } });
}
