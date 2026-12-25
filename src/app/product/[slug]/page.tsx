import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/products";
import Gallery from "@/components/Gallery";
import { isPerfume } from "@/lib/format";
import BuyBox from "./BuyBox";
import { Leaf, Package } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // الأسماء العربية تصل مشفّرة في الرابط (%D8%...) فنفك تشفيرها
  const p = await getProductBySlug(decodeURIComponent(slug));
  if (!p) notFound();
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <p className="text-sm text-cream/50"><a href="/" className="hover:text-gold">الرئيسية</a> / <a href="/shop" className="hover:text-gold">المتجر</a> / <span className="text-gold">{p.name}</span></p>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <Gallery images={p.images} name={p.name} />
        <div>
          {p.isBestSeller && <span className="inline-block bg-gold text-night text-xs font-black px-3 py-1 rounded-full">الأكثر مبيعاً</span>}
          <h1 className="text-3xl md:text-4xl font-black mt-3">{p.name}</h1>
          <div className="card rounded-2xl p-5 mt-5">
            <h2 className="font-extrabold text-gold flex items-center gap-2"><Package className="w-5 h-5" /> الوصف</h2>
            <p className="text-cream/80 leading-relaxed mt-2 whitespace-pre-line">{p.description || "لا يوجد وصف لهذا المنتج بعد."}</p>
          </div>
          {(isPerfume(p.category) || p.notes) && <div className="card rounded-2xl p-5 mt-4">
            <h2 className="font-extrabold text-gold flex items-center gap-2"><Leaf className="w-5 h-5" /> {isPerfume(p.category) ? "مكونات العطر" : "التفاصيل"}</h2>
            <p className="text-cream/80 leading-relaxed mt-2 whitespace-pre-line">{p.notes || "لم تُذكر المكونات بعد."}</p>
          </div>}
          <BuyBox product={{ id: p.id, slug: p.slug, name: p.name, imageId: p.images[0]?.id ?? null }} sizes={p.sizes} />
        </div>
      </div>
    </div>
  );
}
