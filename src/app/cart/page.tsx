"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { fmt, sizeText } from "@/lib/format";
import { Trash2, ShoppingBag, ArrowLeft } from "lucide-react";

export default function CartPage() {
  const { items, remove, setQty, subtotal } = useCart();
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black">سلة <span className="gold-text">التسوق</span></h1>
      {!items.length ? (
        <div className="card rounded-2xl p-12 text-center mt-8"><ShoppingBag className="w-12 h-12 mx-auto text-gold/50" /><p className="mt-4 font-bold text-lg">سلتك فارغة</p><p className="text-cream/60 text-sm mt-1">تصفح المتجر وأضف منتجك المفضل</p><Link href="/shop" className="btn-gold inline-block mt-5 px-6 py-2.5 rounded-full">تصفح المتجر</Link></div>
      ) : (
        <>
          <div className="mt-6 space-y-3">
            {items.map(i => (
              <div key={i.key} className="card rounded-2xl p-3 flex gap-3 items-center">
                <Link href={`/product/${i.slug}`} className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-night">{i.imageId ? <img src={`/api/images/${i.imageId}`} alt={i.name} className="w-full h-full object-cover" /> : <span className="grid place-items-center w-full h-full text-gold font-black">EI</span>}</Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${i.slug}`} className="font-extrabold hover:text-gold block truncate">{i.name}</Link>
                  <p className="text-xs text-cream/60 mt-0.5">{sizeText(i.sizeMl)} — {fmt(i.price)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center border border-gold/50 rounded-full">
                      <button onClick={() => setQty(i.key, i.qty + 1)} className="w-8 h-8 grid place-items-center text-gold font-black">+</button>
                      <span className="w-8 text-center font-black text-sm">{i.qty}</span>
                      <button onClick={() => setQty(i.key, i.qty - 1)} className="w-8 h-8 grid place-items-center text-gold font-black">−</button>
                    </div>
                    <span className="text-gold font-black text-sm">{fmt(i.price * i.qty)}</span>
                  </div>
                </div>
                <button onClick={() => remove(i.key)} className="w-10 h-10 grid place-items-center rounded-full border border-red-400/40 text-red-300 hover:bg-red-500/10" aria-label="حذف"><Trash2 className="w-5 h-5" /></button>
              </div>
            ))}
          </div>
          <div className="card rounded-2xl p-5 mt-6 flex flex-wrap items-center justify-between gap-4">
            <div><p className="text-cream/60 text-sm">المجموع الفرعي (بدون توصيل)</p><p className="text-gold font-black text-2xl">{fmt(subtotal)}</p></div>
            <Link href="/checkout" className="btn-gold px-7 py-3 rounded-full inline-flex items-center gap-2">إتمام الطلب <ArrowLeft className="w-5 h-5" /></Link>
          </div>
          <p className="text-xs text-cream/50 mt-3 text-center">سعر التوصيل يُحسب حسب الولاية في صفحة إتمام الطلب</p>
        </>
      )}
    </div>
  );
}
