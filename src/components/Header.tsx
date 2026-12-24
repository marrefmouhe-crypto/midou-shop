"use client";
import Link from "next/link";
import { useState } from "react";
import { ShoppingBag, Menu, X, Search, Sparkles } from "lucide-react";
import { useCart } from "@/lib/cart";
import logo from "@/assets/logo-mark.jpg";
import { CATEGORIES } from "@/lib/format";

export default function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const links = [["الرئيسية", "/"], ["المتجر", "/shop"], ["تواصل معنا", "/contact"]];
  return (
    <header className="sticky top-0 z-40 bg-night/95 backdrop-blur border-b border-gold/30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <img src={logo.src} alt="EI STORE" className="h-14 w-auto" />
          <span className="leading-tight"><span className="block font-black text-xl gold-text">EI STORE</span></span>
        </Link>
        <form className="hidden md:flex flex-1 max-w-md mx-auto relative" onSubmit={e => { e.preventDefault(); window.location.href = `/shop?q=${encodeURIComponent(q)}`; }}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن عطر..." className="input !rounded-full !py-2 ps-10" />
          <Search className="absolute start-3 top-2.5 w-5 h-5 text-gold" />
        </form>
        <nav className="hidden lg:flex items-center gap-5 text-sm font-bold ms-auto">
          {links.map(([t, h]) => <Link key={h + t} href={h} className="hover:text-gold transition">{t}</Link>)}
        </nav>
        <Link href="/cart" className="relative ms-auto lg:ms-0 w-11 h-11 grid place-items-center rounded-full border border-gold/50 hover:bg-card transition" aria-label="السلة">
          <ShoppingBag className="w-5 h-5 text-gold" />
          {count > 0 && <span className="absolute -top-1 -end-1 bg-gold text-night text-xs font-black w-5 h-5 rounded-full grid place-items-center">{count}</span>}
        </Link>
        <button onClick={() => setOpen(!open)} className="lg:hidden w-11 h-11 grid place-items-center rounded-full border border-gold/50" aria-label="القائمة">{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
      </div>
      {open && (
        <div className="lg:hidden border-t border-gold/20 px-4 py-3 space-y-1 bg-card">
          <form className="relative mb-2" onSubmit={e => { e.preventDefault(); window.location.href = `/shop?q=${encodeURIComponent(q)}`; }}>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن عطر..." className="input !rounded-full !py-2 ps-10" />
            <Search className="absolute start-3 top-2.5 w-5 h-5 text-gold" />
          </form>
          {links.map(([t, h]) => <Link key={h + t} href={h} onClick={() => setOpen(false)} className="flex items-center gap-2 py-2.5 font-bold border-b border-white/5"><Sparkles className="w-4 h-4 text-gold" />{t}</Link>)}
        </div>
      )}
      <nav className="max-w-7xl mx-auto px-4 pb-3 flex gap-2 overflow-x-auto no-scrollbar">
        {CATEGORIES.map(([c, t]) => <Link key={c} href={`/shop?category=${c}`} className="shrink-0 rounded-full border border-gold/40 px-4 py-1.5 text-xs font-bold hover:bg-card hover:text-gold transition">{t}</Link>)}
      </nav>
    </header>
  );
}
