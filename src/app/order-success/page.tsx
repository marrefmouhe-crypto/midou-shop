import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default async function Success({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <CheckCircle2 className="w-20 h-20 mx-auto text-gold" />
      <h1 className="text-3xl font-black mt-5">تم استلام <span className="gold-text">طلبك بنجاح</span></h1>
      <p className="text-cream/70 mt-3 leading-relaxed">شكراً لثقتك بـ EI STORE. سنتصل بك قريباً على رقم هاتفك لتأكيد الطلب قبل الإرسال.</p>
      {id && <div className="card rounded-2xl p-4 mt-6"><p className="text-sm text-cream/60">رقم الطلب</p><p className="font-black text-gold mt-1 break-all" dir="ltr">{id}</p></div>}
      <div className="card rounded-2xl p-4 mt-4 text-sm text-cream/80">الدفع عند الاستلام — جهّز المبلغ نقداً عند وصول طلبك.</div>
      <div className="flex gap-3 justify-center mt-7 flex-wrap"><Link href="/shop" className="btn-gold px-6 py-2.5 rounded-full">متابعة التسوق</Link><Link href="/" className="px-6 py-2.5 rounded-full border border-gold/60 font-bold">العودة للرئيسية</Link></div>
    </div>
  );
}
