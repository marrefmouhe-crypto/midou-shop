export const WHATSAPP = "0777 33 96 67";
export const WHATSAPP_URL = "https://wa.me/213777339667";
export const INSTAGRAM = "ei.store.1"; // اسم حساب الانستقرام بدون @
export const fmt = (n: number) => `${Number(n || 0).toLocaleString("fr-DZ")} دج`;
export const CATEGORIES: [string, string][] = [["women", "عطور نسائية"], ["men", "عطور رجالية"], ["watches", "ساعات"], ["acc_women", "إكسسوارات نسائية"], ["acc_men", "إكسسوارات رجالية"], ["packs", "طقم إكسسوارات (Pack)"]];
export const CATEGORY_LABEL: Record<string, string> = { ...Object.fromEntries(CATEGORIES), unisex: "عطور للجنسين" };
export const isPerfume = (c: string) => c === "men" || c === "women" || c === "unisex";
// العطور للجنسين تظهر في القسمين
// الساعات والإكسسوارات والباك بلا حجم: تُحفظ بقيمة 1
export const sizeText = (ml: number) => (ml <= 1 ? "قطعة" : `${ml} مل`);
export const inCategory = (productCategory: string, wanted: string) => productCategory === wanted || (productCategory === "unisex" && (wanted === "men" || wanted === "women"));
export const STATUS_LABEL: Record<string, string> = { new: "جديد", confirmed: "مؤكد", shipped: "مرسل", delivered: "مستلم", cancelled: "ملغى" };
export function slugify(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\u0600-\u06FFa-z0-9-]/g, "").replace(/-+/g, "-") || `product-${Date.now()}`;
}
