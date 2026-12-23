import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, wilayas, productSizes } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const list = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const items = await db.select().from(orderItems);
  return NextResponse.json(list.map(o => ({ ...o, items: items.filter(i => i.orderId === o.id) })));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { customerName, phone, wilayaId, commune, address, deliveryType, items } = body;
  if (!customerName?.trim() || !phone?.trim() || !wilayaId || !commune?.trim() || !address?.trim() || !deliveryType) return NextResponse.json({ error: "املأ جميع حقول الطلب" }, { status: 400 });
  if (!Array.isArray(items) || !items.length) return NextResponse.json({ error: "السلة فارغة" }, { status: 400 });
  if (!/^0\d{9}$/.test(String(phone).replace(/\s/g, ""))) return NextResponse.json({ error: "رقم الهاتف غير صحيح (10 أرقام يبدأ بـ 0)" }, { status: 400 });

  const [wilaya] = await db.select().from(wilayas).where(eq(wilayas.id, Number(wilayaId))).limit(1);
  if (!wilaya) return NextResponse.json({ error: "الولاية غير موجودة" }, { status: 400 });
  const deliveryFee = deliveryType === "home" ? wilaya.homePrice : wilaya.officePrice;

  // Server-side price calculation — never trust client prices
  let subtotal = 0;
  const resolved: { productId: string; productName: string; sizeMl: number; price: number; quantity: number }[] = [];
  for (const it of items) {
    const [size] = await db.select().from(productSizes).where(eq(productSizes.id, String(it.sizeId))).limit(1);
    if (!size) return NextResponse.json({ error: "منتج غير موجود" }, { status: 400 });
    const qty = Math.max(1, Math.min(20, Number(it.qty || 1)));
    if (size.stock < qty) return NextResponse.json({ error: `المخزون غير كافٍ للحجم ${size.sizeMl} مل` }, { status: 400 });
    const [prod] = await db.select().from(productSizes).where(eq(productSizes.id, size.id)).limit(1);
    void prod;
    subtotal += size.price * qty;
    resolved.push({ productId: size.productId, productName: String(it.productName || ""), sizeMl: size.sizeMl, price: size.price, quantity: qty });
  }
  // Fetch product names server-side
  const { products } = await import("@/db/schema");
  for (const r of resolved) {
    const [p] = await db.select().from(products).where(eq(products.id, r.productId)).limit(1);
    if (p) r.productName = p.name;
  }
  const total = subtotal + deliveryFee;
  const [order] = await db.insert(orders).values({ customerName: String(customerName).trim(), phone: String(phone).trim(), wilayaId: wilaya.id, wilayaName: wilaya.name, commune: String(commune).trim(), address: String(address).trim(), deliveryType, deliveryFee, subtotal, total, status: "new" }).returning();
  await db.insert(orderItems).values(resolved.map(r => ({ orderId: order.id, ...r })));
  // Decrement stock
  for (const it of items) {
    const [size] = await db.select().from(productSizes).where(eq(productSizes.id, String(it.sizeId))).limit(1);
    if (size) await db.update(productSizes).set({ stock: size.stock - Math.max(1, Number(it.qty || 1)) }).where(eq(productSizes.id, size.id));
  }
  return NextResponse.json({ ok: true, orderId: order.id, total });
}
