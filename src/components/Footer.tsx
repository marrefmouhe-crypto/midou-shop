import Link from "next/link";
import logo from "@/assets/logo-full.jpg";
import { WHATSAPP, WHATSAPP_URL, INSTAGRAM } from "@/lib/format";
import { Truck, Banknote, ShieldCheck, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gold/30 bg-card mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-4">
        <div>
          <img src={logo.src} alt="EI STORE" className="w-36 h-auto" />
          <p className="text-cream/70 text-sm mt-2 leading-relaxed">عطور وساعات وإكسسوارات مختارة بعناية. الدفع عند الاستلام والتوصيل لجميع ولايات الوطن.</p>
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="block mt-3 text-sm font-bold text-gold">واتساب: <span dir="ltr">{WHATSAPP}</span></a>
          {INSTAGRAM && <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noreferrer" className="block mt-1 text-sm font-bold text-gold">انستقرام: <span dir="ltr">@{INSTAGRAM}</span></a>}
        </div>
        <div>
          <p className="font-extrabold text-gold mb-3">روابط سريعة</p>
          <ul className="space-y-2 text-sm text-cream/80">
            <li><Link className="hover:text-gold" href="/">الرئيسية</Link></li>
            <li><Link className="hover:text-gold" href="/shop">المتجر</Link></li>
            <li><Link className="hover:text-gold" href="/cart">السلة</Link></li>
            <li><Link className="hover:text-gold" href="/contact">تواصل معنا</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-extrabold text-gold mb-3">خدمة الزبائن</p>
          <ul className="space-y-2 text-sm text-cream/80">
            <li className="flex gap-2 items-center"><Banknote className="w-4 h-4 text-gold" /> الدفع عند الاستلام</li>
            <li className="flex gap-2 items-center"><Truck className="w-4 h-4 text-gold" /> توصيل للمنزل أو للمكتب</li>
            <li className="flex gap-2 items-center"><ShieldCheck className="w-4 h-4 text-gold" /> منتجات أصلية</li>
            <li className="flex gap-2 items-center"><Phone className="w-4 h-4 text-gold" /> رد سريع على الطلبات</li>
          </ul>
        </div>
        <div>
          <p className="font-extrabold text-gold mb-3">اطلب الآن</p>
          <p className="text-sm text-cream/70 mb-3">اختر منتجك المفضل واطلبه في دقائق — بدون أي دفع مسبق.</p>
          <Link href="/shop" className="btn-gold inline-block px-5 py-2.5 rounded-full text-sm">تصفح المتجر</Link>
        </div>
      </div>
      <div className="border-t border-gold/20 py-4 text-center text-xs text-cream/50">© {new Date().getFullYear()} EI STORE — جميع الحقوق محفوظة</div>
    </footer>
  );
}
