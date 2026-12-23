"use client";
import { useState } from "react";
import { Lock, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [pw, setPw] = useState(""); const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const router = useRouter();
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setLoading(true);
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    const d = await r.json();
    setLoading(false);
    if (!r.ok) { setErr(d.error || "كلمة السر غير صحيحة"); return; }
    router.refresh();
  }
  return (
    <form onSubmit={submit} className="card rounded-3xl p-8 max-w-md mx-auto mt-10 text-center">
      <span className="w-16 h-16 rounded-full bg-gold text-night grid place-items-center mx-auto"><Lock className="w-8 h-8" /></span>
      <h2 className="font-black text-2xl mt-4">دخول المدير</h2>
      <p className="text-cream/60 text-sm mt-2">هذه المنطقة محمية بكلمة سر — يتم التحقق منها في الخادم</p>
      <input type="password" required value={pw} onChange={e => setPw(e.target.value)} placeholder="كلمة سر المدير" className="input mt-5 text-center" autoFocus />
      {err && <p className="bg-red-500/15 border border-red-400/40 text-red-200 rounded-xl px-4 py-2.5 text-sm font-bold mt-3">{err}</p>}
      <button disabled={loading} className="btn-gold w-full py-3 rounded-full mt-4 flex items-center justify-center gap-2">{loading ? <><Loader2 className="w-5 h-5 animate-spin" /> جارٍ التحقق...</> : "دخول لوحة التحكم"}</button>
    </form>
  );
}
