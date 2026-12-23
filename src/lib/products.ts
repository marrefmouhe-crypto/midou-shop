import { db } from "@/db";
import { products, productSizes, productImages } from "@/db/schema";
import { eq, asc, desc, sql } from "drizzle-orm";

export async function getProducts() {
  const rows = await db.select().from(products).where(eq(products.isActive, true)).orderBy(desc(products.createdAt));
  const sizes = await db.select().from(productSizes);
  const images = await db.select().from(productImages).orderBy(asc(productImages.sortOrder));
  return rows.map(p => {
    const ps = sizes.filter(s => s.productId === p.id);
    const pi = images.filter(i => i.productId === p.id);
    return { ...p, sizes: ps, images: pi, imageId: pi[0]?.id ?? null, minPrice: ps.length ? Math.min(...ps.map(s => s.price)) : null, totalStock: ps.reduce((a, b) => a + b.stock, 0) };
  });
}

export async function getProductBySlug(slug: string) {
  const [p] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  if (!p) return null;
  const sizes = await db.select().from(productSizes).where(eq(productSizes.productId, p.id)).orderBy(asc(productSizes.sizeMl));
  const images = await db.select().from(productImages).where(eq(productImages.productId, p.id)).orderBy(asc(productImages.sortOrder));
  return { ...p, sizes, images };
}

export async function getAllProductsAdmin() {
  const rows = await db.select().from(products).orderBy(desc(products.createdAt));
  const sizes = await db.select().from(productSizes);
  const images = await db.select().from(productImages).orderBy(asc(productImages.sortOrder));
  return rows.map(p => {
    const ps = sizes.filter(s => s.productId === p.id);
    const pi = images.filter(i => i.productId === p.id);
    return { ...p, sizes: ps, images: pi, imageId: pi[0]?.id ?? null, minPrice: ps.length ? Math.min(...ps.map(s => s.price)) : null, totalStock: ps.reduce((a, b) => a + b.stock, 0) };
  });
}
export { sql };
