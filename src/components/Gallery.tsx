"use client";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, X } from "lucide-react";

export default function Gallery({ images, name }: { images: { id: string }[]; name: string }) {
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [scale, setScale] = useState(1);
  const touchX = useRef<number | null>(null);
  const cur = images[idx];
  const go = (d: number) => { setIdx(i => (i + d + images.length) % images.length); setScale(1); };
  return (
    <div>
      <div className="relative rounded-3xl overflow-hidden border border-gold/40 bg-card aspect-square cursor-zoom-in"
        onClick={() => setZoom(true)}
        onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={e => { if (touchX.current == null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); touchX.current = null; }}>
        {cur ? <img src={`/api/images/${cur.id}`} alt={name} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-gold/40 text-6xl font-black">EI</div>}
        <span className="absolute top-3 end-3 bg-night/70 backdrop-blur border border-gold/40 rounded-full px-3 py-1 text-xs font-bold flex items-center gap-1"><ZoomIn className="w-4 h-4 text-gold" /> اضغط للتكبير</span>
        {images.length > 1 && <>
          <button onClick={e => { e.stopPropagation(); go(-1); }} className="absolute top-1/2 -translate-y-1/2 start-3 w-10 h-10 rounded-full bg-night/70 border border-gold/50 grid place-items-center" aria-label="السابق"><ChevronRight className="w-5 h-5" /></button>
          <button onClick={e => { e.stopPropagation(); go(1); }} className="absolute top-1/2 -translate-y-1/2 end-3 w-10 h-10 rounded-full bg-night/70 border border-gold/50 grid place-items-center" aria-label="التالي"><ChevronLeft className="w-5 h-5" /></button>
        </>}
        <span className="absolute bottom-3 start-1/2 -translate-x-1/2 bg-night/70 px-3 py-1 rounded-full text-xs font-bold">{idx + 1} / {images.length}</span>
      </div>
      {images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">{images.map((im, i) => <button key={im.id} onClick={() => setIdx(i)} className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 ${i === idx ? "border-gold" : "border-white/10 opacity-60"}`}><img src={`/api/images/${im.id}`} alt="" className="w-full h-full object-cover" /></button>)}</div>}
      {zoom && cur && (
        <div className="fixed inset-0 z-50 bg-night/95 grid place-items-center p-4" onClick={() => setZoom(false)}>
          <button className="absolute top-4 end-4 w-11 h-11 rounded-full bg-gold text-night grid place-items-center" aria-label="إغلاق"><X className="w-6 h-6" /></button>
          <div className="max-w-3xl w-full overflow-hidden rounded-2xl" onClick={e => e.stopPropagation()}>
            <img src={`/api/images/${cur.id}`} alt={name} style={{ transform: `scale(${scale})` }} className="w-full max-h-[80vh] object-contain transition-transform" />
            <div className="flex justify-center gap-2 mt-4">
              <button onClick={() => setScale(s => Math.max(1, s - 0.25))} className="btn-gold px-4 py-2 rounded-full text-sm">تصغير</button>
              <button onClick={() => setScale(s => Math.min(3, s + 0.25))} className="btn-gold px-4 py-2 rounded-full text-sm">تكبير</button>
              <button onClick={() => go(1)} className="px-4 py-2 rounded-full border border-gold text-sm font-bold">الصورة التالية</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
