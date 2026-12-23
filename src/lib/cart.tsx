"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = { key: string; productId: string; sizeId: string; slug: string; name: string; imageId: string | null; sizeMl: number; price: number; qty: number };
const Ctx = createContext<{ items: CartItem[]; add: (i: CartItem) => void; remove: (k: string) => void; setQty: (k: string, q: number) => void; clear: () => void; count: number; subtotal: number } | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => { try { const raw = localStorage.getItem("ei_cart"); if (raw) setItems(JSON.parse(raw)); } catch {} }, []);
  useEffect(() => { try { localStorage.setItem("ei_cart", JSON.stringify(items)); } catch {} }, [items]);
  const add = (i: CartItem) => setItems(prev => { const ex = prev.find(x => x.key === i.key); if (ex) return prev.map(x => x.key === i.key ? { ...x, qty: x.qty + i.qty } : x); return [...prev, i]; });
  const remove = (k: string) => setItems(prev => prev.filter(x => x.key !== k));
  const setQty = (k: string, q: number) => setItems(prev => q <= 0 ? prev.filter(x => x.key !== k) : prev.map(x => x.key === k ? { ...x, qty: q } : x));
  const clear = () => setItems([]);
  return <Ctx.Provider value={{ items, add, remove, setQty, clear, count: items.reduce((a, b) => a + b.qty, 0), subtotal: items.reduce((a, b) => a + b.price * b.qty, 0) }}>{children}</Ctx.Provider>;
}
export function useCart() { const c = useContext(Ctx); if (!c) throw new Error("cart"); return c; }
