"use client";
import { useEffect, useRef, useState } from "react";
import { fmt, STATUS_LABEL, CATEGORIES, CATEGORY_LABEL, isPerfume, sizeText } from "@/lib/format";
import { Plus, Pencil, Trash2, LogOut, Upload, X, Package, ShoppingBag, MapPin, MessageSquare, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

type Size = { id?: string; sizeMl: number; price: number; stock: number };
type Product = { id: string; name: string; slug: string; description: string; notes: string; category: string; isBestSeller: boolean; isActive: boolean; sizes: Size[]; images: { id: string }[]; imageId: string | null };
type Wilaya = { id: number; name: string; homePrice: number; officePrice: number };
type Order = { id: string; customerName: string; phone: string; wilayaName: string; commune: string; address: string; deliveryType: string; deliveryFee: number; subtotal: number; total: number; status: string; createdAt: string; items: { productName: string; sizeMl: number; price: number; quantity: number }[] };
type Msg = { id: string; name: string; phone: string; message: string; createdAt: string };

async function compress(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const max = 1000;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d")!; ctx.drawImage(bmp, 0, 0, w, h);
  return c.toDataURL("image/jpeg", 0.82);
}

const emptyForm = { name: "", slug: "", description: "", notes: "", category: "unisex", isBestSeller: false, isActive: true, sizes: [{ sizeMl: 100, price: 2500, stock: 0 }] as Size[], images: [] as string[] };

export default function Dashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<"products" | "orders" | "wilayas" | "messages">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [busy, setBusy] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    fetch("/api/products").then(r => r.json()).then(setProducts).catch(() => {});
    fetch("/api/orders").then(r => r.json()).then(d => Array.isArray(d) ? setOrders(d) : []).catch(() => {});
    fetch("/api/wilayas").then(r => r.json()).then(setWilayas).catch(() => {});
    fetch("/api/contact").then(r => r.json()).then(d => Array.isArray(d) ? setMsgs(d) : []).catch(() => {});
  };
  useEffect(load, []);

  async function logout() { await fetch("/api/admin/login", { method: "DELETE" }); router.refresh(); }

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setBusy(true); setErr("");
    try {
      const out: string[] = [];
      for (const f of Array.from(files)) { if (!f.type.startsWith("image/")) continue; out.push(await compress(f)); }
      setForm(f => ({ ...f, images: [...f.images, ...out] }));
    } catch { setErr("تعذر ضغط الصورة، حاول مرة أخرى"); }
    setBusy(false);
  }

  function startEdit(p: Product) {
    setEditing(p.id);
    setForm({ name: p.name, slug: p.slug, description: p.description, notes: p.notes, category: p.category, isBestSeller: p.isBestSeller, isActive: p.isActive, sizes: p.sizes.map(s => ({ sizeMl: s.sizeMl, price: s.price, stock: s.stock })), images: [] });
    setExistingImages(p.images.map(i => i.id));
    setErr(""); setOk("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setOk(""); setBusy(true);
    const totalImages = existingImages.length + form.images.length;
    if (totalImages < 2) { setErr(`يجب رفع صورتين على الأقل (لديك ${totalImages})`); setBusy(false); return; }
    const payload = { ...form, images: [...existingImages.map(id => "keep:" + id), ...form.images] };
    try {
      let res: Response;
      if (editing) {
        res = await fetch(`/api/products/${editing}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      } else {
        res = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "حدث خطأ");
      setOk(editing ? "تم تحديث المنتج بنجاح" : "تمت إضافة المنتج بنجاح");
      setForm(emptyForm); setEditing(null); setExistingImages([]);
      load();
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  async function delProduct(id: string) {
    if (!confirm("حذف هذا المنتج نهائياً؟")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" }); load();
  }

  async function setStatus(id: string, status: string) {
    await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); load();
  }

  async function saveWilayas() {
    setBusy(true);
    await fetch("/api/wilayas", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wilayas: wilayas.map(w => ({ id: w.id, homePrice: w.homePrice, officePrice: w.officePrice })) }) });
    setOk("تم حفظ أسعار التوصيل"); setBusy(false); load();
  }

  const tabs = [["products", "المنتجات", Package], ["orders", "الطلبات", ShoppingBag], ["wilayas", "أسعار التوصيل", MapPin], ["messages", "رسائل التواصل", MessageSquare]] as const;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map(([k, t, Icon]) => <button key={k} onClick={() => setTab(k)} className={`px-4 py-2.5 rounded-full font-bold text-sm flex items-center gap-2 ${tab === k ? "bg-gold text-night" : "border border-gold/50 hover:bg-card"}`}><Icon className="w-4 h-4" />{t}{k === "orders" && orders.length > 0 ? ` (${orders.length})` : ""}</button>)}
        <button onClick={logout} className="ms-auto px-4 py-2.5 rounded-full border border-red-400/50 text-red-300 font-bold text-sm flex items-center gap-2"><LogOut className="w-4 h-4" /> خروج</button>
      </div>
      {ok && <p className="mt-4 bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 rounded-xl px-4 py-3 text-sm font-bold">{ok}</p>}
      {err && <p className="mt-4 bg-red-500/15 border border-red-400/40 text-red-200 rounded-xl px-4 py-3 text-sm font-bold">{err}</p>}

      {tab === "products" && (
        <div className="grid gap-6 lg:grid-cols-5 mt-6">
          <form onSubmit={saveProduct} className="card rounded-2xl p-5 lg:col-span-2 space-y-4 h-fit">
            <h2 className="font-black text-xl text-gold flex items-center gap-2"><Plus className="w-5 h-5" /> {editing ? "تعديل منتج" : "إضافة منتج جديد"}</h2>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="اسم العطر *" className="input" />
            <input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="الرابط (slug) — يُولّد تلقائياً إن تركته فارغاً" className="input" dir="ltr" style={{ textAlign: "right" }} />
            <select value={form.category} onChange={e => { const category = e.target.value; setForm(f => ({ ...f, category, sizes: isPerfume(category) ? f.sizes.map(s => ({ ...s, sizeMl: s.sizeMl > 1 ? s.sizeMl : 100 })) : [{ sizeMl: 1, price: isPerfume(f.category) ? 0 : f.sizes[0]?.price ?? 0, stock: f.sizes[0]?.stock ?? 0 }] })); }} className="input">
              {CATEGORIES.map(([c, t]) => <option key={c} value={c}>{t}</option>)}
              <option value="unisex">{CATEGORY_LABEL.unisex}</option>
            </select>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف العطر" rows={3} className="input" />
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="مكونات العطر (مقدمة، قلب، قاعدة...)" rows={3} className="input" />
            <label className="flex items-center gap-2 font-bold text-sm"><input type="checkbox" checked={form.isBestSeller} onChange={e => setForm({ ...form, isBestSeller: e.target.checked })} className="w-5 h-5 accent-[#D4AF37]" /> الأكثر مبيعاً</label>
            <label className="flex items-center gap-2 font-bold text-sm"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-5 h-5 accent-[#D4AF37]" /> ظاهر في المتجر</label>

            <div>
              <p className="font-bold text-sm mb-2">الصور (صورتان على الأقل — تُضغط وتُحفظ في قاعدة البيانات)</p>
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={e => onFiles(e.target.files)} />
              <button type="button" onClick={() => fileRef.current?.click()} className="w-full border-2 border-dashed border-gold/50 rounded-xl py-6 text-center hover:bg-night transition flex flex-col items-center gap-2"><Upload className="w-7 h-7 text-gold" /><span className="text-sm font-bold">{busy ? "جارٍ الضغط..." : "اختر صوراً من الهاتف أو الحاسوب"}</span></button>
              {(existingImages.length > 0 || form.images.length > 0) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {existingImages.map(id => <span key={id} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gold/40"><img src={`/api/images/${id}`} alt="" className="w-full h-full object-cover" /><button type="button" onClick={() => setExistingImages(existingImages.filter(x => x !== id))} className="absolute top-0 end-0 bg-red-500 text-white w-5 h-5 grid place-items-center"><X className="w-3 h-3" /></button></span>)}
                  {form.images.map((src, i) => <span key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gold"><img src={src} alt="" className="w-full h-full object-cover" /><button type="button" onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))} className="absolute top-0 end-0 bg-red-500 text-white w-5 h-5 grid place-items-center"><X className="w-3 h-3" /></button></span>)}
                </div>
              )}
              <p className="text-xs text-cream/50 mt-2">المجموع: {existingImages.length + form.images.length} صورة</p>
            </div>

            <div>
              <p className="font-bold text-sm mb-2">{isPerfume(form.category) ? "الأحجام (مل) والأسعار والمخزون" : "السعر (دج) والمخزون"}</p>
              {form.sizes.map((s, i) => (
                <div key={i} className={`grid gap-2 mb-2 ${isPerfume(form.category) ? "grid-cols-4" : "grid-cols-2"}`}>
                  {isPerfume(form.category) && <input type="number" min="1" value={s.sizeMl} onChange={e => setForm(f => ({ ...f, sizes: f.sizes.map((x, j) => j === i ? { ...x, sizeMl: Number(e.target.value) } : x) }))} placeholder="مل" className="input !px-2 text-center" />}
                  <input type="number" min="0" value={s.price} onChange={e => setForm(f => ({ ...f, sizes: f.sizes.map((x, j) => j === i ? { ...x, price: Number(e.target.value) } : x) }))} placeholder="السعر" className="input !px-2 text-center" />
                  <input type="number" min="0" value={s.stock} onChange={e => setForm(f => ({ ...f, sizes: f.sizes.map((x, j) => j === i ? { ...x, stock: Number(e.target.value) } : x) }))} placeholder="المخزون" className="input !px-2 text-center" />
                  {isPerfume(form.category) && <button type="button" onClick={() => setForm(f => ({ ...f, sizes: f.sizes.filter((_, j) => j !== i) }))} className="rounded-xl border border-red-400/40 text-red-300 grid place-items-center"><Trash2 className="w-4 h-4" /></button>}
                </div>
              ))}
              {isPerfume(form.category) && <button type="button" onClick={() => setForm(f => ({ ...f, sizes: [...f.sizes, { sizeMl: 100, price: 2500, stock: 0 }] }))} className="text-gold font-bold text-sm flex items-center gap-1"><Plus className="w-4 h-4" /> إضافة حجم</button>}
            </div>
            <button disabled={busy} className="btn-gold w-full py-3 rounded-full flex items-center justify-center gap-2">{busy && <Loader2 className="w-5 h-5 animate-spin" />}{editing ? "حفظ التعديلات" : "إضافة المنتج"}</button>
            {editing && <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); setExistingImages([]); }} className="w-full py-2 text-cream/60 font-bold text-sm">إلغاء التعديل</button>}
          </form>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-black text-xl">المنتجات ({products.length})</h2>
            {!products.length && <div className="card rounded-2xl p-10 text-center text-cream/60">لا توجد منتجات بعد — أضف أول منتج من النموذج</div>}
            {products.map(p => (
              <div key={p.id} className="card rounded-2xl p-3 flex gap-3 items-center">
                <span className="w-16 h-16 rounded-xl overflow-hidden bg-night shrink-0">{p.imageId ? <img src={`/api/images/${p.imageId}`} alt="" className="w-full h-full object-cover" /> : <span className="grid place-items-center w-full h-full text-gold font-black">EI</span>}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold truncate">{p.name}</p>
                  <p className="text-xs text-cream/60 mt-0.5">{CATEGORY_LABEL[p.category]} — {p.sizes.length} حجم — مخزون {p.sizes.reduce((a, b) => a + b.stock, 0)} — {p.isActive ? "ظاهر" : "مخفي"}{p.isBestSeller ? " — الأكثر مبيعاً" : ""}</p>
                  <p className="text-xs text-gold font-bold mt-0.5">{p.sizes.map(s => `${sizeText(s.sizeMl)}: ${fmt(s.price)}`).join(" | ")}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => startEdit(p)} className="w-10 h-10 grid place-items-center rounded-full bg-gold text-night" aria-label="تعديل"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => delProduct(p.id)} className="w-10 h-10 grid place-items-center rounded-full border border-red-400/50 text-red-300" aria-label="حذف"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-6 space-y-3">
          <h2 className="font-black text-xl">الطلبات ({orders.length})</h2>
          {!orders.length && <div className="card rounded-2xl p-10 text-center text-cream/60">لا توجد طلبات بعد</div>}
          {orders.map(o => (
            <div key={o.id} className="card rounded-2xl p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[200px]">
                  <p className="font-extrabold">{o.customerName} — <span dir="ltr">{o.phone}</span></p>
                  <p className="text-xs text-cream/60 mt-1">{o.wilayaName} — {o.commune} — {o.address} — {o.deliveryType === "home" ? "توصيل للمنزل" : "توصيل للمكتب"}</p>
                  <p className="text-xs text-cream/60 mt-1">{new Date(o.createdAt).toLocaleString("ar-DZ")}</p>
                </div>
                <div className="text-end">
                  <p className="text-gold font-black text-lg">{fmt(o.total)}</p>
                  <p className="text-xs text-cream/50">منتجات {fmt(o.subtotal)} + توصيل {fmt(o.deliveryFee)}</p>
                </div>
                <select value={o.status} onChange={e => setStatus(o.id, e.target.value)} className="input !w-auto !py-2 font-bold">
                  {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="mt-3 border-t border-gold/20 pt-3 text-sm space-y-1">{o.items.map((it, i) => <p key={i} className="text-cream/80">{it.productName} — {sizeText(it.sizeMl)} × {it.quantity} = <span className="text-gold font-bold">{fmt(it.price * it.quantity)}</span></p>)}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "wilayas" && (
        <div className="mt-6">
          <div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="font-black text-xl">أسعار التوصيل حسب الولاية (دج)</h2><button onClick={saveWilayas} disabled={busy} className="btn-gold px-6 py-2.5 rounded-full text-sm">حفظ الكل</button></div>
          <div className="card rounded-2xl p-4 mt-4 overflow-x-auto">
            <table className="w-full text-sm min-w-[520px]">
              <thead><tr className="text-gold text-start"><th className="text-start py-2">الولاية</th><th className="text-start py-2">للمنزل (دج)</th><th className="text-start py-2">للمكتب (دج)</th></tr></thead>
              <tbody>{wilayas.map((w, i) => (
                <tr key={w.id} className="border-t border-white/5">
                  <td className="py-2 font-bold">{w.id} — {w.name}</td>
                  <td className="py-2"><input type="number" min="0" value={w.homePrice} onChange={e => setWilayas(ws => ws.map((x, j) => j === i ? { ...x, homePrice: Number(e.target.value) } : x))} className="input !w-32 !py-1.5" /></td>
                  <td className="py-2"><input type="number" min="0" value={w.officePrice} onChange={e => setWilayas(ws => ws.map((x, j) => j === i ? { ...x, officePrice: Number(e.target.value) } : x))} className="input !w-32 !py-1.5" /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="mt-6 space-y-3">
          <h2 className="font-black text-xl">رسائل التواصل ({msgs.length})</h2>
          {!msgs.length && <div className="card rounded-2xl p-10 text-center text-cream/60">لا توجد رسائل بعد</div>}
          {msgs.map(m => <div key={m.id} className="card rounded-2xl p-4"><p className="font-extrabold">{m.name} {m.phone && <span className="text-gold text-sm" dir="ltr">({m.phone})</span>}</p><p className="text-cream/80 mt-2 leading-relaxed">{m.message}</p><p className="text-xs text-cream/40 mt-2">{new Date(m.createdAt).toLocaleString("ar-DZ")}</p></div>)}
        </div>
      )}
    </div>
  );
}
