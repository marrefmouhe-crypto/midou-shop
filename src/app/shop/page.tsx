import Link from "next/link";
import { getProducts } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, CATEGORY_LABEL, inCategory } from "@/lib/format";
import { Search, SlidersHorizontal } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Shop({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; min?: string; max?: string }> }) {
  const sp = await searchParams;
  let list = await getProducts();
  const q = (sp.q || "").trim(); const cat = sp.category || ""; const min = sp.min || ""; const max = sp.max || "";
  if (q) list = list.filter(p => p.name.includes(q) || p.description.includes(q) || p.notes.includes(q));
  if (cat) list = list.filter(p => inCategory(p.category, cat));
  if (min) list = list.filter(p => p.minPrice != null && p.minPrice >= Number(min));
  if (max) list = list.filter(p => p.minPrice != null && p.minPrice <= Number(max));

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl md:text-4xl font-black">{cat ? CATEGORY_LABEL[cat] || "المتجر" : "المتجر"} <span className="gold-text">EI STORE</span></h1>
      <p className="text-cream/60 mt-2 text-sm">{list.length} منتج متوفر</p>

      <form className="card rounded-2xl p-4 mt-6 grid gap-3 md:grid-cols-5">
        <div className="relative md:col-span-2">
          <input name="q" defaultValue={q} placeholder="بحث بالاسم أو المكونات..." className="input !ps-10" />
          <Search className="absolute start-3 top-3 w-5 h-5 text-gold" />
        </div>
        <select name="category" defaultValue={cat} className="input">
          <option value="">كل الأقسام</option>
          {CATEGORIES.map(([c, t]) => <option key={c} value={c}>{t}</option>)}
        </select>
        <input name="min" type="number" min="0" defaultValue={min} placeholder="السعر الأدنى (دج)" className="input" />
        <input name="max" type="number" min="0" defaultValue={max} placeholder="السعر الأقصى (دج)" className="input" />
        <button className="btn-gold rounded-xl py-2.5 md:col-span-5 flex items-center justify-center gap-2"><SlidersHorizontal className="w-5 h-5" /> تطبيق التصفية</button>
        {(q || cat || min || max) && <Link href="/shop" className="md:col-span-5 text-center text-gold text-sm font-bold">إعادة تعيين التصفية</Link>}
      </form>

      {list.length ? <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{list.map(p => <ProductCard key={p.id} p={p} />)}</div>
        : <div className="card rounded-2xl p-12 text-center text-cream/60 mt-8"><p className="font-bold text-lg text-cream">لا توجد نتائج مطابقة</p><p className="text-sm mt-2">جرّب تغيير كلمات البحث أو توسيع نطاق السعر</p></div>}
    </div>
  );
}
