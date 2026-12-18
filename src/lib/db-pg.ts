import crypto from "node:crypto";
import { Pool } from "pg";
import {
  AnalyticsSnapshot,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductSpec,
  ProductVariant,
  PromoCode,
  PromoType,
  Review,
  ShippingAddress,
  StoreSettings,
  Subscriber,
} from "./types";

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not configured");
    }
    pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 20000,
      ssl: connectionString.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
    });
  }
  return pool;
}

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  price_cents: number;
  compare_at_cents: number | null;
  category: string;
  image_url: string;
  gallery_json: string;
  variants_json: string;
  specs_json: string;
  stock: number;
  featured: number;
  badge: string | null;
  active: number;
  created_at: Date | string;
  updated_at: Date | string;
  rating_avg?: number | string | null;
  review_count?: number | string | null;
}

function toIso(d: Date | string): string {
  return d instanceof Date ? d.toISOString() : String(d);
}

function mapProduct(row: ProductRow): Product {
  const gallery = JSON.parse(row.gallery_json || "[]") as string[];
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    priceCents: Number(row.price_cents),
    compareAtCents: row.compare_at_cents !== null ? Number(row.compare_at_cents) : null,
    category: row.category,
    imageUrl: row.image_url,
    gallery: gallery.length > 0 ? gallery : [row.image_url],
    variants: JSON.parse(row.variants_json || "[]"),
    specs: JSON.parse(row.specs_json || "[]"),
    stock: Number(row.stock),
    featured: Boolean(row.featured),
    badge: row.badge,
    active: Boolean(row.active),
    ratingAvg: row.rating_avg ? Number(Number(row.rating_avg).toFixed(1)) : 5.0,
    reviewCount: Number(row.review_count ?? 0),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

const PRODUCT_SELECT_WITH_RATINGS = `
  SELECT
    p.*,
    COALESCE((SELECT AVG(r.rating) FROM public.reviews r WHERE r.product_id = p.id), 0) AS rating_avg,
    (SELECT COUNT(*) FROM public.reviews r WHERE r.product_id = p.id) AS review_count
  FROM public.products p
`;

export async function listProducts(opts?: {
  category?: string;
  search?: string;
  sort?: string;
  includeInactive?: boolean;
}): Promise<Product[]> {
  const db = getPool();
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (!opts?.includeInactive) {
    clauses.push("p.active = 1");
  }
  if (opts?.category && opts.category !== "All") {
    params.push(opts.category);
    clauses.push(`p.category = $${params.length}`);
  }
  if (opts?.search?.trim()) {
    params.push(`%${opts.search.trim()}%`);
    const idx = params.length;
    clauses.push(
      `(p.name ILIKE $${idx} OR p.subtitle ILIKE $${idx} OR p.description ILIKE $${idx} OR p.category ILIKE $${idx})`
    );
  }

  let orderBy = "p.featured DESC, p.created_at DESC";
  if (opts?.sort === "price-asc") orderBy = "p.price_cents ASC";
  else if (opts?.sort === "price-desc") orderBy = "p.price_cents DESC";
  else if (opts?.sort === "newest") orderBy = "p.created_at DESC";
  else if (opts?.sort === "rating") orderBy = "rating_avg DESC, review_count DESC";

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const { rows } = await db.query<ProductRow>(
    `${PRODUCT_SELECT_WITH_RATINGS} ${where} ORDER BY ${orderBy}`,
    params
  );
  return rows.map(mapProduct);
}

export async function getProductByIdOrSlug(idOrSlug: string): Promise<Product | null> {
  const db = getPool();
  const { rows } = await db.query<ProductRow>(
    `${PRODUCT_SELECT_WITH_RATINGS} WHERE p.id = $1 OR p.slug = $1 LIMIT 1`,
    [idOrSlug]
  );
  return rows[0] ? mapProduct(rows[0]) : null;
}

export async function createProduct(input: {
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  priceCents: number;
  compareAtCents?: number | null;
  category: string;
  imageUrl: string;
  gallery?: string[];
  variants: ProductVariant[];
  specs: ProductSpec[];
  stock: number;
  featured?: boolean;
  badge?: string | null;
  active?: boolean;
}): Promise<Product> {
  const db = getPool();
  const id = `prod_${crypto.randomBytes(6).toString("hex")}`;
  const gallery = input.gallery?.length ? input.gallery : [input.imageUrl];

  await db.query(
    `INSERT INTO public.products (
      id, slug, name, subtitle, description, price_cents, compare_at_cents,
      category, image_url, gallery_json, variants_json, specs_json,
      stock, featured, badge, active
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
    [
      id,
      input.slug,
      input.name,
      input.subtitle,
      input.description,
      input.priceCents,
      input.compareAtCents ?? null,
      input.category,
      input.imageUrl,
      JSON.stringify(gallery),
      JSON.stringify(input.variants),
      JSON.stringify(input.specs),
      input.stock,
      input.featured ? 1 : 0,
      input.badge ?? null,
      input.active === false ? 0 : 1,
    ]
  );

  return (await getProductByIdOrSlug(id))!;
}

export async function updateProduct(
  id: string,
  patch: Partial<{
    name: string;
    subtitle: string;
    description: string;
    priceCents: number;
    compareAtCents: number | null;
    category: string;
    imageUrl: string;
    gallery: string[];
    variants: ProductVariant[];
    specs: ProductSpec[];
    stock: number;
    featured: boolean;
    badge: string | null;
    active: boolean;
  }>
): Promise<Product | null> {
  const db = getPool();
  const existing = await getProductByIdOrSlug(id);
  if (!existing) return null;

  const nextImageUrl = patch.imageUrl ?? existing.imageUrl;
  let nextGallery = patch.gallery ?? existing.gallery;
  if (!nextGallery.includes(nextImageUrl)) {
    nextGallery = [nextImageUrl, ...nextGallery];
  }

  await db.query(
    `UPDATE public.products SET
      name = $1, subtitle = $2, description = $3, price_cents = $4,
      compare_at_cents = $5, category = $6, image_url = $7, gallery_json = $8,
      variants_json = $9, specs_json = $10, stock = $11, featured = $12,
      badge = $13, active = $14, updated_at = NOW()
     WHERE id = $15`,
    [
      patch.name ?? existing.name,
      patch.subtitle ?? existing.subtitle,
      patch.description ?? existing.description,
      patch.priceCents ?? existing.priceCents,
      patch.compareAtCents !== undefined ? patch.compareAtCents : existing.compareAtCents,
      patch.category ?? existing.category,
      nextImageUrl,
      JSON.stringify(nextGallery),
      JSON.stringify(patch.variants ?? existing.variants),
      JSON.stringify(patch.specs ?? existing.specs),
      patch.stock ?? existing.stock,
      (patch.featured ?? existing.featured) ? 1 : 0,
      patch.badge !== undefined ? patch.badge : existing.badge,
      (patch.active ?? existing.active) ? 1 : 0,
      existing.id,
    ]
  );

  return getProductByIdOrSlug(existing.id);
}

export async function deleteProduct(id: string): Promise<boolean> {
  const db = getPool();
  const res = await db.query("DELETE FROM public.products WHERE id = $1", [id]);
  return (res.rowCount ?? 0) > 0;
}

/* ==================== REVIEWS ==================== */

interface ReviewRow {
  id: string;
  product_id: string;
  product_name?: string;
  author_name: string;
  author_location: string;
  rating: number;
  title: string;
  body: string;
  verified_purchase: number;
  created_at: Date | string;
}

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    authorName: row.author_name,
    authorLocation: row.author_location,
    rating: Number(row.rating),
    title: row.title,
    body: row.body,
    verifiedPurchase: Boolean(row.verified_purchase),
    createdAt: toIso(row.created_at),
  };
}

export async function listReviews(productId?: string): Promise<Review[]> {
  const db = getPool();
  const { rows } = productId
    ? await db.query<ReviewRow>(
        `SELECT r.*, p.name AS product_name
         FROM public.reviews r
         LEFT JOIN public.products p ON p.id = r.product_id
         WHERE r.product_id = $1
         ORDER BY r.created_at DESC`,
        [productId]
      )
    : await db.query<ReviewRow>(
        `SELECT r.*, p.name AS product_name
         FROM public.reviews r
         LEFT JOIN public.products p ON p.id = r.product_id
         ORDER BY r.created_at DESC`
      );
  return rows.map(mapReview);
}

export async function createReview(input: {
  productId: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  title: string;
  body: string;
}): Promise<Review> {
  const db = getPool();
  const product = await getProductByIdOrSlug(input.productId);
  if (!product) throw new Error("Product not found");

  const matched = await db.query(
    `SELECT o.id FROM public.orders o
     JOIN public.order_items oi ON oi.order_id = o.id
     WHERE oi.product_id = $1 AND LOWER(o.customer_name) = LOWER($2)
     LIMIT 1`,
    [product.id, input.authorName.trim()]
  );

  const id = `rev_${crypto.randomBytes(6).toString("hex")}`;
  await db.query(
    `INSERT INTO public.reviews (
      id, product_id, author_name, author_location, rating, title, body, verified_purchase
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      id,
      product.id,
      input.authorName.trim(),
      input.authorLocation.trim() || "Worldwide",
      Math.min(5, Math.max(1, Math.round(input.rating))),
      input.title.trim(),
      input.body.trim(),
      matched.rows.length > 0 ? 1 : 0,
    ]
  );

  const { rows } = await db.query<ReviewRow>(
    `SELECT r.*, p.name AS product_name FROM public.reviews r
     LEFT JOIN public.products p ON p.id = r.product_id WHERE r.id = $1`,
    [id]
  );
  return mapReview(rows[0]);
}

export async function deleteReview(id: string): Promise<boolean> {
  const db = getPool();
  const res = await db.query("DELETE FROM public.reviews WHERE id = $1", [id]);
  return (res.rowCount ?? 0) > 0;
}

/* ==================== PROMO CODES ==================== */

interface PromoRow {
  id: string;
  code: string;
  type: PromoType;
  value: number;
  min_order_cents: number;
  description: string;
  active: number;
  usage_count: number;
  created_at: Date | string;
}

function mapPromo(row: PromoRow): PromoCode {
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    value: Number(row.value),
    minOrderCents: Number(row.min_order_cents),
    description: row.description,
    active: Boolean(row.active),
    usageCount: Number(row.usage_count),
    createdAt: toIso(row.created_at),
  };
}

export async function listPromoCodes(): Promise<PromoCode[]> {
  const db = getPool();
  const { rows } = await db.query<PromoRow>(
    "SELECT * FROM public.promo_codes ORDER BY created_at DESC"
  );
  return rows.map(mapPromo);
}

export async function evaluatePromoCode(
  rawCode: string,
  subtotalCents: number
): Promise<{
  valid: boolean;
  promo?: PromoCode;
  discountCents: number;
  freeShipping: boolean;
  message: string;
}> {
  const db = getPool();
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, discountCents: 0, freeShipping: false, message: "Enter a promo code." };
  }

  const { rows } = await db.query<PromoRow>(
    "SELECT * FROM public.promo_codes WHERE UPPER(code) = $1 LIMIT 1",
    [code]
  );
  const row = rows[0];
  if (!row || !row.active) {
    return {
      valid: false,
      discountCents: 0,
      freeShipping: false,
      message: "Invalid or expired code. Try WELCOME10, FREESHIP, or PLAY15.",
    };
  }

  const promo = mapPromo(row);
  if (subtotalCents < promo.minOrderCents) {
    return {
      valid: false,
      promo,
      discountCents: 0,
      freeShipping: false,
      message: `Minimum order of $${(promo.minOrderCents / 100).toFixed(0)} required for ${promo.code}.`,
    };
  }

  if (promo.type === "percent") {
    const discountCents = Math.round((subtotalCents * promo.value) / 100);
    return {
      valid: true,
      promo,
      discountCents,
      freeShipping: false,
      message: `${promo.value}% discount applied (${promo.code}).`,
    };
  }
  if (promo.type === "fixed") {
    const discountCents = Math.min(subtotalCents, promo.value);
    return {
      valid: true,
      promo,
      discountCents,
      freeShipping: false,
      message: `$${(promo.value / 100).toFixed(0)} bundle savings applied (${promo.code}).`,
    };
  }
  return {
    valid: true,
    promo,
    discountCents: 0,
    freeShipping: true,
    message: `Complimentary Tracked Shipping applied (${promo.code}).`,
  };
}

export async function createPromoCode(input: {
  code: string;
  type: PromoType;
  value: number;
  minOrderCents: number;
  description: string;
}): Promise<PromoCode> {
  const db = getPool();
  const id = `promo_${crypto.randomBytes(5).toString("hex")}`;
  const code = input.code.trim().toUpperCase();
  const { rows } = await db.query<PromoRow>(
    `INSERT INTO public.promo_codes (id, code, type, value, min_order_cents, description, active, usage_count)
     VALUES ($1,$2,$3,$4,$5,$6,1,0) RETURNING *`,
    [id, code, input.type, input.value, input.minOrderCents, input.description.trim()]
  );
  return mapPromo(rows[0]);
}

export async function togglePromoCode(id: string, active: boolean): Promise<PromoCode | null> {
  const db = getPool();
  const { rows } = await db.query<PromoRow>(
    "UPDATE public.promo_codes SET active = $1 WHERE id = $2 RETURNING *",
    [active ? 1 : 0, id]
  );
  return rows[0] ? mapPromo(rows[0]) : null;
}

export async function deletePromoCode(id: string): Promise<boolean> {
  const db = getPool();
  const res = await db.query("DELETE FROM public.promo_codes WHERE id = $1", [id]);
  return (res.rowCount ?? 0) > 0;
}

/* ==================== STORE SETTINGS ==================== */

export async function getStoreSettings(): Promise<StoreSettings> {
  const db = getPool();
  const { rows } = await db.query<{ key: string; value: string }>(
    "SELECT key, value FROM public.store_settings"
  );
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    brandName: map.get("brandName") || "PAWLO",
    announcementText:
      map.get("announcementText") ||
      "Free Tracked Shipping Over $55 · Save $15 on Play Kits With Code PLAY15",
    freeShippingThresholdCents: Number(map.get("freeShippingThresholdCents") || 5500),
    standardShippingCents: Number(map.get("standardShippingCents") || 800),
    supportEmail: map.get("supportEmail") || "hello@pawlo.pet",
  };
}

export async function updateStoreSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
  const db = getPool();
  const pairs: [string, string][] = [];
  if (patch.brandName !== undefined) pairs.push(["brandName", patch.brandName]);
  if (patch.announcementText !== undefined) pairs.push(["announcementText", patch.announcementText]);
  if (patch.freeShippingThresholdCents !== undefined) {
    pairs.push(["freeShippingThresholdCents", String(patch.freeShippingThresholdCents)]);
  }
  if (patch.standardShippingCents !== undefined) {
    pairs.push(["standardShippingCents", String(patch.standardShippingCents)]);
  }
  if (patch.supportEmail !== undefined) pairs.push(["supportEmail", patch.supportEmail]);

  for (const [k, v] of pairs) {
    await db.query(
      `INSERT INTO public.store_settings (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [k, v]
    );
  }
  return getStoreSettings();
}

/* ==================== ORDERS ==================== */

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  shipping_address_json: string;
  currency: string;
  subtotal_cents: number;
  shipping_cents: number;
  discount_cents: number;
  total_cents: number;
  promo_code: string | null;
  status: OrderStatus;
  payment_method: string;
  created_at: Date | string;
}

interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  variant_name: string;
  unit_price_cents: number;
  quantity: number;
  image_url: string;
}

async function hydrateOrders(rows: OrderRow[]): Promise<Order[]> {
  if (rows.length === 0) return [];
  const db = getPool();
  const orderIds = rows.map((r) => r.id);
  const { rows: allItems } = await db.query<OrderItemRow>(
    "SELECT * FROM public.order_items WHERE order_id = ANY($1::text[])",
    [orderIds]
  );

  const itemsByOrder = new Map<string, OrderItem[]>();
  for (const i of allItems) {
    const list = itemsByOrder.get(i.order_id) || [];
    list.push({
      id: i.id,
      orderId: i.order_id,
      productId: i.product_id,
      productName: i.product_name,
      productSlug: i.product_slug,
      variantName: i.variant_name,
      unitPriceCents: Number(i.unit_price_cents),
      quantity: Number(i.quantity),
      imageUrl: i.image_url,
    });
    itemsByOrder.set(i.order_id, list);
  }

  return rows.map((r) => ({
    id: r.id,
    orderNumber: r.order_number,
    customerName: r.customer_name,
    customerEmail: r.customer_email,
    shippingAddress: JSON.parse(r.shipping_address_json) as ShippingAddress,
    currency: r.currency,
    subtotalCents: Number(r.subtotal_cents),
    shippingCents: Number(r.shipping_cents),
    discountCents: Number(r.discount_cents),
    totalCents: Number(r.total_cents),
    promoCode: r.promo_code,
    status: r.status,
    paymentMethod: r.payment_method,
    createdAt: toIso(r.created_at),
    items: itemsByOrder.get(r.id) || [],
  }));
}

export async function listOrders(): Promise<Order[]> {
  const db = getPool();
  const { rows } = await db.query<OrderRow>(
    "SELECT * FROM public.orders ORDER BY created_at DESC"
  );
  return hydrateOrders(rows);
}

export async function getOrderByIdOrNumber(idOrNumber: string): Promise<Order | null> {
  const db = getPool();
  const { rows } = await db.query<OrderRow>(
    "SELECT * FROM public.orders WHERE id = $1 OR UPPER(order_number) = UPPER($1) LIMIT 1",
    [idOrNumber]
  );
  if (!rows[0]) return null;
  const hydrated = await hydrateOrders([rows[0]]);
  return hydrated[0] ?? null;
}

export async function lookupOrder(orderNumber: string, email?: string): Promise<Order | null> {
  const order = await getOrderByIdOrNumber(orderNumber.trim());
  if (!order) return null;
  if (email?.trim()) {
    if (order.customerEmail.toLowerCase() !== email.trim().toLowerCase()) {
      return null;
    }
  }
  return order;
}

export async function createOrder(input: {
  customerName: string;
  customerEmail: string;
  shippingAddress: ShippingAddress;
  currency: string;
  shippingMethod?: "standard" | "priority";
  promoCode?: string | null;
  items: { productId: string; variantName: string; quantity: number }[];
}): Promise<Order> {
  const db = getPool();
  const settings = await getStoreSettings();
  const id = `ord_${crypto.randomBytes(6).toString("hex")}`;
  const seq = 1003 + Math.floor(Math.random() * 8900);
  const orderNumber = `PW-${new Date().getFullYear()}-${seq}`;

  const client = await db.connect();
  try {
    await client.query("BEGIN");

    let subtotalCents = 0;
    const resolvedItems: { product: Product; variantName: string; quantity: number }[] = [];

    for (const item of input.items) {
      const product = await getProductByIdOrSlug(item.productId);
      if (!product || !product.active) {
        throw new Error(`Product unavailable: ${item.productId}`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }
      subtotalCents += product.priceCents * item.quantity;
      resolvedItems.push({
        product,
        variantName: item.variantName || product.variants[0]?.name || "Standard",
        quantity: item.quantity,
      });
    }

    let discountCents = 0;
    let shippingCents =
      input.shippingMethod === "priority"
        ? 1900
        : subtotalCents >= settings.freeShippingThresholdCents
        ? 0
        : settings.standardShippingCents;
    let appliedCode: string | null = null;

    if (input.promoCode?.trim()) {
      const evalRes = await evaluatePromoCode(input.promoCode, subtotalCents);
      if (evalRes.valid && evalRes.promo) {
        discountCents = evalRes.discountCents;
        if (evalRes.freeShipping && input.shippingMethod !== "priority") shippingCents = 0;
        appliedCode = evalRes.promo.code;
        await client.query(
          "UPDATE public.promo_codes SET usage_count = usage_count + 1 WHERE id = $1",
          [evalRes.promo.id]
        );
      }
    }

    const totalCents = Math.max(0, subtotalCents - discountCents + shippingCents);

    await client.query(
      `INSERT INTO public.orders (
        id, order_number, customer_name, customer_email, shipping_address_json,
        currency, subtotal_cents, shipping_cents, discount_cents, total_cents,
        promo_code, status, payment_method
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'paid','card_demo')`,
      [
        id,
        orderNumber,
        input.customerName,
        input.customerEmail,
        JSON.stringify(input.shippingAddress),
        input.currency || "USD",
        subtotalCents,
        shippingCents,
        discountCents,
        totalCents,
        appliedCode,
      ]
    );

    for (const ri of resolvedItems) {
      await client.query(
        `INSERT INTO public.order_items (
          id, order_id, product_id, product_name, product_slug, variant_name,
          unit_price_cents, quantity, image_url
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          `oi_${crypto.randomBytes(6).toString("hex")}`,
          id,
          ri.product.id,
          ri.product.name,
          ri.product.slug,
          ri.variantName,
          ri.product.priceCents,
          ri.quantity,
          ri.product.imageUrl,
        ]
      );

      await client.query(
        "UPDATE public.products SET stock = GREATEST(0, stock - $1), updated_at = NOW() WHERE id = $2",
        [ri.quantity, ri.product.id]
      );
    }

    await client.query("COMMIT");
    return (await getOrderByIdOrNumber(id))!;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order | null> {
  const db = getPool();
  const existing = await getOrderByIdOrNumber(id);
  if (!existing) return null;
  await db.query("UPDATE public.orders SET status = $1 WHERE id = $2", [status, existing.id]);
  return getOrderByIdOrNumber(existing.id);
}

/* ==================== SUBSCRIBERS ==================== */

export async function listSubscribers(): Promise<Subscriber[]> {
  const db = getPool();
  const { rows } = await db.query<{ id: string; email: string; created_at: Date | string }>(
    "SELECT id, email, created_at FROM public.subscribers ORDER BY created_at DESC"
  );
  return rows.map((r) => ({ id: r.id, email: r.email, createdAt: toIso(r.created_at) }));
}

export async function addSubscriber(email: string): Promise<{ alreadySubscribed: boolean }> {
  const db = getPool();
  const normalized = email.trim().toLowerCase();
  const existing = await db.query("SELECT id FROM public.subscribers WHERE email = $1", [
    normalized,
  ]);
  if (existing.rows.length > 0) return { alreadySubscribed: true };
  await db.query("INSERT INTO public.subscribers (id, email) VALUES ($1, $2)", [
    `sub_${crypto.randomBytes(6).toString("hex")}`,
    normalized,
  ]);
  return { alreadySubscribed: false };
}

/* ==================== ANALYTICS ==================== */

export async function getStoreMetrics(): Promise<AnalyticsSnapshot> {
  const db = getPool();
  const [revRes, prodRes, subRes, revCountRes, catRes, dailyRes] = await Promise.all([
    db.query<{ total: string; count: string }>(
      "SELECT COALESCE(SUM(total_cents), 0) AS total, COUNT(*) AS count FROM public.orders WHERE status != 'cancelled'"
    ),
    db.query<{ total: string; lowstock: string }>(
      "SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN stock <= 10 THEN 1 ELSE 0 END), 0) AS lowstock FROM public.products WHERE active = 1"
    ),
    db.query<{ count: string }>("SELECT COUNT(*) AS count FROM public.subscribers"),
    db.query<{ count: string }>("SELECT COUNT(*) AS count FROM public.reviews"),
    db.query<{ category: string; revenuecents: string; units: string }>(`
      SELECT
        COALESCE(p.category, 'Other') AS category,
        COALESCE(SUM(oi.unit_price_cents * oi.quantity), 0) AS revenuecents,
        COALESCE(SUM(oi.quantity), 0) AS units
      FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      LEFT JOIN public.products p ON p.id = oi.product_id
      WHERE o.status != 'cancelled'
      GROUP BY COALESCE(p.category, 'Other')
      ORDER BY revenuecents DESC
    `),
    db.query<{ date: string; revenuecents: string; orders: string }>(`
      SELECT
        TO_CHAR(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS date,
        COALESCE(SUM(total_cents), 0) AS revenuecents,
        COUNT(*) AS orders
      FROM public.orders
      WHERE status != 'cancelled'
      GROUP BY TO_CHAR(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD')
      ORDER BY date ASC
      LIMIT 14
    `),
  ]);

  const totalRev = Number(revRes.rows[0]?.total || 0);
  const orderCount = Number(revRes.rows[0]?.count || 0);

  return {
    totalRevenueCents: totalRev,
    orderCount,
    averageOrderValueCents: orderCount > 0 ? Math.round(totalRev / orderCount) : 0,
    activeProducts: Number(prodRes.rows[0]?.total || 0),
    lowStockCount: Number(prodRes.rows[0]?.lowstock || 0),
    subscriberCount: Number(subRes.rows[0]?.count || 0),
    reviewCount: Number(revCountRes.rows[0]?.count || 0),
    revenueByCategory: catRes.rows.map((r) => ({
      category: r.category,
      revenueCents: Number(r.revenuecents),
      units: Number(r.units),
    })),
    dailyRevenue: dailyRes.rows.map((r) => ({
      date: r.date,
      revenueCents: Number(r.revenuecents),
      orders: Number(r.orders),
    })),
  };
}
