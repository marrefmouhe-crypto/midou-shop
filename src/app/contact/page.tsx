"use client";
import { useState } from "react";
import { Send, CheckCircle2, Phone, AtSign, MapPin } from "lucide-react";

import igQr from "@/assets/instagram-qr.png";
import qr from "@/assets/whatsapp-qr.png";
import { WHATSAPP, WHATSAPP_URL, INSTAGRAM } from "@/lib/format";

export default function Contact() {
  const [f, setF] = useState({ name: "", phone: "", message: "" });
  const [done, setDone] = useState(false); const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json();
    if (!r.ok) { setErr(d.error || "حدث خطأ"); return; }
    setDone(true);
  }
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black">تواصل <span className="gold-text">معنا</span></h1>
      <p className="text-cream/60 mt-2 text-sm">أرسل لنا رسالتك وسنرد عليك في أقرب وقت</p>
      <div className="grid gap-6 md:grid-cols-5 mt-6">
        <div className="md:col-span-2 space-y-3">
          {([[Phone, "واتساب / الهاتف", WHATSAPP, WHATSAPP_URL], [AtSign, "انستقرام", INSTAGRAM ? "@" + INSTAGRAM : "قريباً", INSTAGRAM ? `https://instagram.com/${INSTAGRAM}` : ""], [MapPin, "التوصيل", "جميع ولايات الوطن — للمنزل أو للمكتب", ""]] as const).map(([Icon, t, d, href]) => (
            <a key={t} href={href || undefined} target="_blank" rel="noreferrer" className="card rounded-2xl p-4 flex gap-3"><span className="w-11 h-11 rounded-full bg-gold text-night grid place-items-center shrink-0"><Icon className="w-5 h-5" /></span><div><p className="font-extrabold text-gold">{t}</p><p className="text-sm text-cream/70 mt-0.5" dir="auto">{d}</p></div></a>
          ))}
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="card rounded-2xl p-5 block text-center">
            <img src={qr.src} alt="كود QR للتواصل عبر واتساب" className="w-44 h-44 mx-auto rounded-xl bg-white" />
            <p className="font-extrabold text-gold mt-3">امسح الكود وتواصل معنا على واتساب</p>
          </a>
          <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noreferrer" className="card rounded-2xl p-5 block text-center">
            <img src={igQr.src} alt="كود QR لصفحة الانستقرام" className="w-44 h-44 mx-auto rounded-xl bg-white" />
            <p className="font-extrabold text-gold mt-3">امسح الكود وتابعنا على انستقرام</p>
          </a>
        </div>
        <div className="md:col-span-3">
          {done ? <div className="card rounded-2xl p-10 text-center"><CheckCircle2 className="w-14 h-14 mx-auto text-gold" /><p className="font-black text-xl mt-4">تم إرسال رسالتك بنجاح</p><p className="text-cream/60 text-sm mt-2">شكراً لتواصلك مع EI STORE</p></div> : (
            <form onSubmit={submit} className="card rounded-2xl p-5 space-y-4">
              <div><label className="block font-bold text-sm mb-1.5">الاسم *</label><input required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} className="input" /></div>
              <div><label className="block font-bold text-sm mb-1.5">رقم الهاتف</label><input value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} className="input" placeholder="05xxxxxxxx" /></div>
              <div><label className="block font-bold text-sm mb-1.5">رسالتك *</label><textarea required rows={5} value={f.message} onChange={e => setF({ ...f, message: e.target.value })} className="input" placeholder="اكتب استفسارك هنا..." /></div>
              {err && <p className="text-red-300 text-sm font-bold">{err}</p>}
              <button className="btn-gold w-full py-3 rounded-full flex items-center justify-center gap-2"><Send className="w-5 h-5" /> إرسال الرسالة</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
