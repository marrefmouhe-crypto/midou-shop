// يضيف العطور مرة واحدة فقط. آمن لإعادة التشغيل: لا يعيد ما حذفته ولا يغيّر تعديلاتك.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import pg from "pg";

const PRICE = 2500;
const STOCK = 10; // عدّله من لوحة التحكم

// active: false = مخفي حتى تؤكد من لوحة التحكم
const PRODUCTS = [
  { slug: "travel-men", key: "travel", count: 3, ml: 100, active: true, name: "Travel Men - BAZICOS", description: "ماء عطر (Eau de Parfum) من BAZICOS، بخاخ 100 مل." },
  { slug: "pink-perfume", key: "pink", count: 2, ml: 100, active: true, name: "العطر الوردي", description: "" },
  { slug: "valentino-born-in-roma-intense", key: "valentino", count: 3, ml: 100, active: false, name: "Valentino Uomo Born in Roma Intense", description: "" },
  { slug: "good-girl", key: "goodgirl", count: 3, ml: 80, active: false, name: "Good Girl - Carolina Herrera", description: "" },
  { slug: "kayali-yum-boujee-marshmallow-81", key: "yum", count: 3, ml: 100, active: false, name: "Kayali Yum Boujee Marshmallow 81", description: "" },
  { slug: "kayali-eden-juicy-apple-01", key: "eden", count: 2, ml: 100, active: false, name: "Kayali Eden Juicy Apple 01", description: "" },
];

const WILAYAS = "أدرار|الشلف|الأغواط|أم البواقي|باتنة|بجاية|بسكرة|بشار|البليدة|البويرة|تمنراست|تبسة|تلمسان|تيارت|تيزي وزو|الجزائر|الجلفة|جيجل|سطيف|سعيدة|سكيكدة|سيدي بلعباس|عنابة|قالمة|قسنطينة|المدية|مستغانم|المسيلة|معسكر|ورقلة|وهران|البيض|إليزي|برج بوعريريج|بومرداس|الطارف|تندوف|تيسمسيلت|الوادي|خنشلة|سوق أهراس|تيبازة|ميلة|عين الدفلى|النعامة|عين تموشنت|غرداية|غليزان|تيميمون|برج باجي مختار|أولاد جلال|بني عباس|عين صالح|عين قزام|تقرت|جانت|المغير|المنيعة".split("|");

if (!process.env.DATABASE_URL) {
  console.log("seed: DATABASE_URL غير مضبوط، تم التخطي");
  process.exit(0);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const { rows } = await client.query("select to_regclass('public.products') as t");
  if (!rows[0].t) {
    console.log("seed: الجداول غير موجودة بعد. شغّل: npx drizzle-kit push ثم أعد النشر");
  } else {
    await client.query("create table if not exists seed_log (key text primary key)");
    // الأقسام الجديدة (خارج المعاملة حتى يمكن استعمالها بعدها)
    for (const c of ["watches", "acc_women", "acc_men", "packs"]) await client.query(`alter type category add value if not exists '${c}'`);
    await client.query("begin");
    const once = async (key) => (await client.query("insert into seed_log (key) values ($1) on conflict do nothing", [key])).rowCount === 1;
    if (await once("price-2500")) await client.query("update product_sizes set price = $1", [PRICE]);
    // تُضاف فقط إن كانت غير موجودة، ولا تغيّر أسعار التوصيل
    for (const [i, name] of WILAYAS.entries()) await client.query("insert into wilayas (id, name) values ($1,$2) on conflict (id) do nothing", [i + 1, name]);
    for (const p of PRODUCTS) {
      if (!(await once(p.slug))) continue;
      const r = await client.query(
        "insert into products (name, slug, description, is_active) values ($1,$2,$3,$4) on conflict (slug) do nothing returning id",
        [p.name, p.slug, p.description, p.active],
      );
      if (!r.rowCount) continue;
      const id = r.rows[0].id;
      await client.query("insert into product_sizes (product_id, size_ml, price, stock) values ($1,$2,$3,$4)", [id, p.ml, PRICE, STOCK]);
      for (let i = 1; i <= p.count; i++) {
        const data = (await readFile(new URL(`../seed-images/${p.key}-${i}.jpg`, import.meta.url))).toString("base64");
        await client.query("insert into product_images (product_id, data, sort_order) values ($1,$2,$3)", [id, data, i - 1]);
      }
      console.log("seed: أضيف", p.name);
    }
    if (await once("categories-v1")) {
      const move = (c, slugs) => client.query("update products set category = $1 where category = 'unisex' and slug = any($2)", [c, slugs]);
      await move("men", ["travel-men", "valentino-born-in-roma-intense"]);
      await move("women", ["pink-perfume", "good-girl", "kayali-yum-boujee-marshmallow-81", "kayali-eden-juicy-apple-01"]);
    }
    await client.query("commit");
  }
} finally {
  await client.end();
}
