import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products, productSizes, productImages } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isAdminRequest } from "@/lib/auth";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "اسم المنتج مطلوب" }, { status: 400 });
  const images: string[] = Array.isArray(body.images) ? body.images : [];
  if (images.length < 2) return NextResponse.json({ error: "يجب أن تبقى صورتان على الأقل" }, { status: 400 });
  const sizes = Array.isArray(body.sizes) ? body.sizes : [];
  if (!sizes.length) return NextResponse.json({ error: "أضف حجماً واحداً على الأقل" }, { status: 400 });
  await db.update(products).set({ name, slug: slugify(body.slug || name), description: String(body.description || ""), notes: String(body.notes || ""), category: body.category || "unisex", isBestSeller: !!body.isBestSeller, isActive: body.isActive !== false }).where(eq(products.id, id));
  await db.delete(productSizes).where(eq(productSizes.productId, id));
  await db.insert(productSizes).values(sizes.map((s: any) => ({ productId: id, sizeMl: Number(s.sizeMl), price: Number(s.price), stock: Number(s.stock || 0) })));
  const existing = await db.select().from(productImages).where(eq(productImages.productId, id));
  const keepIds = images.filter((s: string) => String(s).startsWith("keep:")).map((s: string) => String(s).slice(5));
  const newOnes = images.filter((s: string) => !String(s).startsWith("keep:"));
  await db.delete(productImages).where(eq(productImages.productId, id));
  const rows: { productId: string; data: string; mime: string; sortOrder: number }[] = [];
  keepIds.forEach((kid: string, i: number) => { const ex = existing.find(e => e.id === kid); if (ex) rows.push({ productId: id, data: ex.data, mime: ex.mime, sortOrder: i }); });
  newOnes.forEach((data: string, i: number) => rows.push({ productId: id, data: String(data).replace(/^data:image\/\w+;base64,/, ""), mime: "image/jpeg", sortOrder: keepIds.length + i }));
  if (rows.length) await db.insert(productImages).values(rows);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const { id } = await params;
  await db.delete(products).where(eq(products.id, id));
  return NextResponse.json({ ok: true });
}
