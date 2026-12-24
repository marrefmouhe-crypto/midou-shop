"use client";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { fmt, sizeText } from "@/lib/format";
import { ShoppingBag, Check } from "lucide-react";
import { useRouter } from "next/navigation";

type Size = { id: string; sizeMl: number; price: number; stock: number };

export default function BuyBox({ product, sizes }: { product: { id: string; slug: string; name: string; imageId: string | null }; sizes: Size[] }) {
  const { add } = useCart();
  const router = useRouter();
  const [sel, setSel] = useState<string>(sizes[0]?.id || "");
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const size = sizes.find(s => s.id === sel);
  if (!sizes.length) return <div className="card rounded-2xl p-5 mt-5 text-cream/70">هذا المنتج لا تتوفر له أحجام بعد.</div>;
  const out = !size || size.stock <= 0;
  return (
    <div className="card rounded-2xl p-5 mt-5">
      <h2 className="font-extrabold text-gold">{sizes.every(s => s.sizeMl <= 1) ? "السعر" : "اختر الحجم (مل)"}</h2>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
        {sizes.map(s => (
          <button key={s.id} onClick={() => { setSel(s.id); setQty(1); }} className={`rounded-xl border p-3 text-center transition ${sel === s.id ? "bg-gold text-night border-gold" : "border-gold/40 hover:border-gold"}`}>
            <span className="block font-black">{sizeText(s.sizeMl)}</span>
            <span className={`block text-sm font-bold mt-0.5 ${sel === s.id ? "text-night" : "text-gold"}`}>{fmt(s.price)}</span>
            <span className={`block text-[11px] mt-1 ${s.stock > 0 ? "opacity-70" : "text-red-400"}`}>{s.stock > 0 ? `المخزون: ${s.stock}` : "نفد المخزون"}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="font-bold text-sm">الكمية:</span>
        <div className="flex items-center border border-gold/50 rounded-full overflow-hidden">
          <button onClick={() => setQty(q => Math.min(size?.stock || 1, q + 1))} className="w-10 h-10 grid place-items-center text-gold font-black text-lg">+</button>
          <span className="w-10 text-center font-black">{qty}</span>
          <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 grid place-items-center text-gold font-black text-lg">−</button>
        </div>
        {size && <span className="ms-auto text-gold font-black text-lg">{fmt(size.price * qty)}</span>}
      </div>
      <button disabled={out} onClick={() => { if (!size) return; add({ key: `${product.id}-${size.id}`, productId: product.id, sizeId: size.id, slug: product.slug, name: product.name, imageId: product.imageId, sizeMl: size.sizeMl, price: size.price, qty }); setDone(true); setTimeout(() => router.push("/cart"), 700); }} className="btn-gold w-full mt-4 py-3.5 rounded-full flex items-center justify-center gap-2">
        {done ? <><Check className="w-5 h-5" /> تمت الإضافة إلى السلة</> : <><ShoppingBag className="w-5 h-5" /> {out ? "غير متوفر حالياً" : "أضف إلى السلة"}</>}
      </button>
      <p className="text-xs text-cream/50 text-center mt-3">الدفع عند الاستلام — بدون أي بطاقة بنكية</p>
    </div>
  );
}
