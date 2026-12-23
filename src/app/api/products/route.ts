import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products, productSizes, productImages } from "@/db/schema";
import { isAdminRequest } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { getProducts, getAllProductsAdmin } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (isAdminRequest(req)) return NextResponse.json(await getAllProductsAdmin());
  const { searchParams } = new URL(req.url);
  let list = await getProducts();
  const q = (searchParams.get("q") || "").trim();
  const cat = searchParams.get("category") || "";
  const min = searchParams.get("min"); const max = searchParams.get("max");
  if (q) list = list.filter(p => p.name.includes(q) || p.description.includes(q));
  if (cat) list = list.filter(p => p.category === cat);
  if (min) list = list.filter(p => p.minPrice != null && p.minPrice >= Number(min));
  if (max) list = list.filter(p => p.minPrice != null && p.minPrice <= Number(max));
  return NextResponse.json(list.map(p => ({ ...p, images: p.images.map(i => ({ id: i.id, sortOrder: i.sortOrder })) })));
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "اسم المنتج مطلوب" }, { status: 400 });
  const images: string[] = Array.isArray(body.images) ? body.images : [];
  if (images.length < 2) return NextResponse.json({ error: "يجب رفع صورتين على الأقل لكل منتج" }, { status: 400 });
  const sizes: { sizeMl: number; price: number; stock: number }[] = Array.isArray(body.sizes) ? body.sizes : [];
  if (!sizes.length || sizes.some(s => !s.sizeMl || s.price == null || Number(s.price) < 0)) return NextResponse.json({ error: "أضف حجماً واحداً على الأقل مع سعر صحيح" }, { status: 400 });
  const slug = slugify(body.slug || name);
  const [p] = await db.insert(products).values({ name, slug, description: String(body.description || ""), notes: String(body.notes || ""), category: body.category || "unisex", isBestSeller: !!body.isBestSeller, isActive: body.isActive !== false }).returning();
  await db.insert(productSizes).values(sizes.map(s => ({ productId: p.id, sizeMl: Number(s.sizeMl), price: Number(s.price), stock: Number(s.stock || 0) })));
  await db.insert(productImages).values(images.map((data: string, i: number) => ({ productId: p.id, data: String(data).replace(/^data:image\/\w+;base64,/, ""), mime: "image/jpeg", sortOrder: i })));
  return NextResponse.json({ ok: true, id: p.id });
}
