"use client";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { fmt, sizeText } from "@/lib/format";
import { useRouter } from "next/navigation";
import { Banknote, Home, Building2, Loader2 } from "lucide-react";

type Wilaya = { id: number; name: string; homePrice: number; officePrice: number };

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [form, setForm] = useState({ customerName: "", phone: "", wilayaId: "", commune: "", address: "", deliveryType: "home" });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  useEffect(() => { fetch("/api/wilayas").then(r => r.json()).then(setWilayas).catch(() => {}); }, []);
  const wilaya = wilayas.find(w => String(w.id) === form.wilayaId);
  const fee = wilaya ? (form.deliveryType === "home" ? wilaya.homePrice : wilaya.officePrice) : 0;
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!items.length) { setErr("السلة فارغة"); return; }
    setLoading(true);
    try {
      // Re-fetch sizes server-side via product pages is not possible here; send sizeId encoded in key
      const payloadItems = items.map(i => ({ sizeId: (i as any).sizeId || i.key.split("-").pop(), qty: i.qty, productName: i.name }));
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, wilayaId: Number(form.wilayaId), items: payloadItems }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "حدث خطأ");
      clear();
      router.push(`/order-success?id=${data.orderId}`);
    } catch (e: any) { setErr(e.message || "حدث خطأ، حاول مرة أخرى"); } finally { setLoading(false); }
  }

  if (!items.length) return <div className="max-w-2xl mx-auto px-4 py-16 text-center"><p className="font-black text-2xl">سلتك فارغة</p><p className="text-cream/60 mt-2">أضف منتجات أولاً قبل إتمام الطلب</p><a href="/shop" className="btn-gold inline-block mt-5 px-6 py-2.5 rounded-full">الذهاب إلى المتجر</a></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black">إتمام <span className="gold-text">الطلب</span></h1>
      <div className="grid gap-6 lg:grid-cols-5 mt-6">
        <form onSubmit={submit} className="card rounded-2xl p-5 lg:col-span-3 space-y-4">
          <div><label className="block font-bold text-sm mb-1.5">الاسم الكامل *</label><input required value={form.customerName} onChange={e => set("customerName", e.target.value)} className="input" placeholder="مثال: محمد بن أحمد" /></div>
          <div><label className="block font-bold text-sm mb-1.5">رقم الهاتف *</label><input required inputMode="tel" value={form.phone} onChange={e => set("phone", e.target.value)} className="input" placeholder="05xxxxxxxx" dir="ltr" style={{ textAlign: "right" }} /></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="block font-bold text-sm mb-1.5">الولاية *</label>
              <select required value={form.wilayaId} onChange={e => set("wilayaId", e.target.value)} className="input"><option value="">اختر الولاية</option>{wilayas.map(w => <option key={w.id} value={w.id}>{w.id} — {w.name}</option>)}</select></div>
            <div><label className="block font-bold text-sm mb-1.5">البلدية *</label><input required value={form.commune} onChange={e => set("commune", e.target.value)} className="input" placeholder="اسم البلدية" /></div>
          </div>
          <div><label className="block font-bold text-sm mb-1.5">العنوان بالتفصيل *</label><input required value={form.address} onChange={e => set("address", e.target.value)} className="input" placeholder="الحي، الشارع، رقم المنزل..." /></div>
          <div>
            <label className="block font-bold text-sm mb-2">طريقة التوصيل *</label>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => set("deliveryType", "home")} className={`rounded-xl border p-4 text-center ${form.deliveryType === "home" ? "bg-gold text-night border-gold" : "border-gold/40"}`}><Home className="w-6 h-6 mx-auto" /><span className="block font-black mt-1">للمنزل</span><span className="block text-xs mt-1 opacity-80">{wilaya ? fmt(wilaya.homePrice) : "—"}</span></button>
              <button type="button" onClick={() => set("deliveryType", "office")} className={`rounded-xl border p-4 text-center ${form.deliveryType === "office" ? "bg-gold text-night border-gold" : "border-gold/40"}`}><Building2 className="w-6 h-6 mx-auto" /><span className="block font-black mt-1">للمكتب</span><span className="block text-xs mt-1 opacity-80">{wilaya ? fmt(wilaya.officePrice) : "—"}</span></button>
            </div>
          </div>
          <div className="rounded-xl border border-gold/40 bg-night p-4 flex items-center gap-3"><Banknote className="w-8 h-8 text-gold shrink-0" /><p className="text-sm"><span className="font-black text-gold">الدفع عند الاستلام</span> — ادفع نقداً عند استلام طلبك. لا توجد أي خانات بطاقة بنكية.</p></div>
          {err && <p className="bg-red-500/15 border border-red-400/40 text-red-200 rounded-xl px-4 py-3 text-sm font-bold">{err}</p>}
          <button disabled={loading} className="btn-gold w-full py-3.5 rounded-full flex items-center justify-center gap-2">{loading ? <><Loader2 className="w-5 h-5 animate-spin" /> جارٍ إرسال الطلب...</> : "تأكيد الطلب"}</button>
        </form>
        <aside className="card rounded-2xl p-5 lg:col-span-2 h-fit">
          <h2 className="font-extrabold text-gold">ملخص الطلب</h2>
          <div className="mt-4 space-y-3">{items.map(i => <div key={i.key} className="flex justify-between gap-3 text-sm"><span>{i.name} <span className="text-cream/50">({sizeText(i.sizeMl)} × {i.qty})</span></span><span className="font-bold shrink-0">{fmt(i.price * i.qty)}</span></div>)}</div>
          <div className="border-t border-gold/30 mt-4 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-cream/70">المجموع الفرعي</span><span>{fmt(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-cream/70">التوصيل</span><span>{wilaya ? fmt(fee) : "اختر الولاية"}</span></div>
            <div className="flex justify-between text-lg font-black text-gold pt-2 border-t border-gold/30"><span>المجموع الكلي</span><span>{fmt(subtotal + fee)}</span></div>
          </div>
          <p className="text-[11px] text-cream/50 mt-3 leading-relaxed">يُعاد حساب المبلغ نهائياً في الخادم عند تأكيد الطلب لضمان الدقة.</p>
        </aside>
      </div>
    </div>
  );
}
