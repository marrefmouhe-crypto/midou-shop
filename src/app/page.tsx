import Link from "next/link";
import { getProducts } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, inCategory } from "@/lib/format";
import { Truck, Banknote, ShieldCheck, Sparkles, ArrowLeft, SprayCan, Watch, Gem, Gift } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getProducts();
  const icons: Record<string, typeof SprayCan> = { women: SprayCan, men: SprayCan, watches: Watch, acc_women: Gem, acc_men: Gem, packs: Gift };
  const latest = products.slice(0, 8);
  const best = products.filter(p => p.isBestSeller).slice(0, 8);
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-card to-night" />
        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24 text-center">
          <span className="inline-flex items-center gap-2 border border-gold/60 text-gold px-4 py-1.5 rounded-full text-sm font-bold"><Sparkles className="w-4 h-4" /> عطور وساعات وإكسسوارات</span>
          <h1 className="mt-5 text-4xl md:text-6xl font-black leading-tight">اكتشف أناقتك <span className="gold-text">المميز</span><br />من EI STORE</h1>
          <p className="mt-4 text-cream/80 max-w-xl mx-auto leading-relaxed">عطور بسعر 2500 دج، وساعات وإكسسوارات وتجميعات. الدفع عند الاستلام والتوصيل للمنزل أو للمكتب في جميع الولايات.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-gold px-7 py-3 rounded-full inline-flex items-center gap-2">تسوق الآن <ArrowLeft className="w-5 h-5" /></Link>
            <Link href="/contact" className="px-7 py-3 rounded-full border border-gold/60 font-bold hover:bg-card transition">تواصل معنا</Link>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-3 max-w-2xl mx-auto text-center">
            {[["58", "ولاية توصيل"], ["COD", "دفع عند الاستلام"], ["100%", "منتجات أصلية"]].map(([a, b]) => (
              <div key={b} className="card rounded-2xl py-4"><p className="text-gold font-black text-xl">{a}</p><p className="text-xs text-cream/70 mt-1">{b}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-7xl mx-auto px-4 mt-10 grid gap-4 md:grid-cols-3">
        {[[Truck, "توصيل سريع", "للمنزل أو للمكتب حسب اختيارك عند الطلب"], [Banknote, "الدفع عند الاستلام", "ادفع نقداً فقط عند استلام طلبك — بدون بطاقة بنكية"], [ShieldCheck, "جودة مضمونة", "عطور أصلية مع إمكانية التأكد من المنتج عند الاستلام"]].map(([Icon, t, d]: any) => (
          <div key={t} className="card rounded-2xl p-5 flex gap-4"><span className="w-12 h-12 shrink-0 rounded-full bg-gold text-night grid place-items-center"><Icon className="w-6 h-6" /></span><div><p className="font-extrabold text-gold">{t}</p><p className="text-sm text-cream/70 mt-1 leading-relaxed">{d}</p></div></div>
        ))}
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 mt-14">
        <h2 className="text-2xl md:text-3xl font-black text-center">تسوق حسب <span className="gold-text">القسم</span></h2>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {CATEGORIES.map(([c, t]) => {
            const Icon = icons[c];
            const n = products.filter(p => inCategory(p.category, c)).length;
            return <Link key={c} href={`/shop?category=${c}`} className="card rounded-2xl p-5 md:p-8 text-center hover:border-gold hover:-translate-y-1 transition"><Icon className="w-8 h-8 mx-auto text-gold" /><p className="font-black text-base md:text-lg mt-2">{t}</p><p className="text-xs text-cream/60 mt-1">{n ? `${n} منتج` : "قريباً"}</p></Link>;
          })}
        </div>
      </section>

      {/* LATEST */}
      <section className="max-w-7xl mx-auto px-4 mt-14">
        <div className="flex items-end justify-between gap-4"><h2 className="text-2xl md:text-3xl font-black">أحدث <span className="gold-text">العطور</span></h2><Link href="/shop" className="text-gold font-bold text-sm shrink-0">عرض الكل ←</Link></div>
        {latest.length ? <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{latest.map(p => <ProductCard key={p.id} p={p} />)}</div> : <Empty text="لم تُضف منتجات بعد — أضفها من لوحة التحكم /admin" />}
      </section>

      {/* BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 mt-14">
        <div className="flex items-end justify-between gap-4"><h2 className="text-2xl md:text-3xl font-black">الأكثر <span className="gold-text">مبيعاً</span></h2><Link href="/shop" className="text-gold font-bold text-sm shrink-0">عرض الكل ←</Link></div>
        {best.length ? <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{best.map(p => <ProductCard key={p.id} p={p} />)}</div> : <Empty text="لا توجد منتجات مميزة كالأكثر مبيعاً بعد — حدّدها من لوحة التحكم" />}
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 mt-14">
        <div className="card rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute -top-20 -start-20 w-64 h-64 rounded-full bg-gold/10 blur-3xl" />
          <h2 className="text-2xl md:text-4xl font-black">اطلب عطرك الآن — <span className="gold-text">الدفع عند الاستلام</span></h2>
          <p className="text-cream/70 mt-3 max-w-lg mx-auto">املأ نموذج الطلب في دقائق وسنتصل بك لتأكيد الطلب قبل الإرسال.</p>
          <Link href="/shop" className="btn-gold inline-block mt-6 px-8 py-3 rounded-full">ابدأ التسوق</Link>
        </div>
      </section>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="card rounded-2xl p-10 text-center text-cream/60 mt-6"><SprayCan className="w-10 h-10 mx-auto text-gold/50" /><p className="mt-3">{text}</p></div>;
}
