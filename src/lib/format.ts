export const fmt = (n: number) => `${Number(n || 0).toLocaleString("fr-DZ")} دج`;
export const CATEGORY_LABEL: Record<string, string> = { men: "رجالي", women: "نسائي", unisex: "للجنسين" };
export const STATUS_LABEL: Record<string, string> = { new: "جديد", confirmed: "مؤكد", shipped: "مرسل", delivered: "مستلم", cancelled: "ملغى" };
export function slugify(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\u0600-\u06FFa-z0-9-]/g, "").replace(/-+/g, "-") || `product-${Date.now()}`;
}
