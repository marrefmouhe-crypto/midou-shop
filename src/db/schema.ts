import { pgTable, uuid, text, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const categoryEnum = pgEnum("category", ["men", "women", "unisex", "watches", "acc_women", "acc_men", "packs"]);
export const deliveryTypeEnum = pgEnum("delivery_type", ["home", "office"]);
export const orderStatusEnum = pgEnum("order_status", ["new", "confirmed", "shipped", "delivered", "cancelled"]);

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  notes: text("notes").notNull().default(""),
  category: categoryEnum("category").notNull().default("unisex"),
  isBestSeller: boolean("is_best_seller").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const productSizes = pgTable("product_sizes", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  sizeMl: integer("size_ml").notNull(),
  price: integer("price").notNull(),
  stock: integer("stock").notNull().default(0),
});

export const productImages = pgTable("product_images", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  data: text("data").notNull(),
  mime: text("mime").notNull().default("image/jpeg"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const wilayas = pgTable("wilayas", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  homePrice: integer("home_price").notNull().default(0),
  officePrice: integer("office_price").notNull().default(0),
});

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  wilayaId: integer("wilaya_id").references(() => wilayas.id),
  wilayaName: text("wilaya_name").notNull(),
  commune: text("commune").notNull(),
  address: text("address").notNull(),
  deliveryType: deliveryTypeEnum("delivery_type").notNull(),
  deliveryFee: integer("delivery_fee").notNull().default(0),
  subtotal: integer("subtotal").notNull(),
  total: integer("total").notNull(),
  status: orderStatusEnum("status").notNull().default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id"),
  productName: text("product_name").notNull(),
  sizeMl: integer("size_ml").notNull(),
  price: integer("price").notNull(),
  quantity: integer("quantity").notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().default(""),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
