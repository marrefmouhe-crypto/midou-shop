import Link from "next/link";
import { CATEGORY_LABEL, fmt } from "@/lib/format";

export type CardProduct = { id: string; name: string; slug: string; category: string; isBestSeller: boolean; imageId: string | null; minPrice: number | null; totalStock: number };

export default function ProductCard({ p }: { p: CardProduct }) {
  return (
    <Link href={`/product/${p.slug}`} className="card rounded-2xl overflow-hidden group hover:border-gold transition block">
      <div className="relative aspect-square bg-night overflow-hidden">
        {p.imageId ? <img src={`/api/images/${p.imageId}`} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" /> : <div className="w-full h-full grid place-items-center text-gold/40 text-5xl font-black">EI</div>}
        <span className="absolute bottom-3 start-3 bg-night/80 text-gold text-xs font-bold px-2.5 py-1 rounded-full border border-gold/40">{CATEGORY_LABEL[p.category]}</span>
        {p.isBestSeller && <span className="absolute top-3 start-3 bg-gold text-night text-xs font-black px-2.5 py-1 rounded-full">الأكثر مبيعاً</span>}
      </div>
      <div className="p-4">
        <h3 className="font-extrabold text-lg leading-snug group-hover:text-gold transition">{p.name}</h3>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-gold font-black">{p.minPrice != null ? `ابتداءً من ${fmt(p.minPrice)}` : "السعر يُحدد قريباً"}</span>
          <span className={`text-xs font-bold ${p.totalStock > 0 ? "text-emerald-300" : "text-red-300"}`}>{p.totalStock > 0 ? "متوفر" : "غير متوفر"}</span>
        </div>
      </div>
    </Link>
  );
}
