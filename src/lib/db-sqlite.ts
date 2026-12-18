import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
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

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "pawlo.db");

let dbInstance: DatabaseSync | null = null;

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      compare_at_cents INTEGER,
      category TEXT NOT NULL,
      image_url TEXT NOT NULL,
      gallery_json TEXT NOT NULL,
      variants_json TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 25,
      featured INTEGER NOT NULL DEFAULT 0,
      badge TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      shipping_address_json TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      subtotal_cents INTEGER NOT NULL,
      shipping_cents INTEGER NOT NULL,
      discount_cents INTEGER NOT NULL DEFAULT 0,
      total_cents INTEGER NOT NULL,
      promo_code TEXT,
      status TEXT NOT NULL DEFAULT 'paid',
      payment_method TEXT NOT NULL DEFAULT 'card_demo',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      product_slug TEXT NOT NULL,
      variant_name TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_location TEXT NOT NULL,
      rating INTEGER NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      verified_purchase INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL,
      value INTEGER NOT NULL,
      min_order_cents INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      usage_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const now = new Date().toISOString();

  const prodCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
  if (prodCount.count === 0) {
    const initialProducts = [
      {
        id: "prod_pebble_ball",
        slug: "pebble-slow-feed-treat-ball",
        name: "Pebble Slow-Feed Treat Ball",
        subtitle: "BPA-free silicone rolling puzzle for calm meals & solo play",
        description:
          "Engineered with internal baffle chambers that gently pace kibble and freeze-dried treats as your dog nudges and rolls it across the floor. Molded from soft-touch, food-grade platinum silicone that is whisper-quiet on hardwood floors and top-rack dishwasher safe.",
        price_cents: 3200,
        compare_at_cents: 3800,
        category: "Enrichment",
        image_url: "/images/pawlo-pebble-ball.jpg",
        gallery_json: JSON.stringify([
          "/images/pawlo-pebble-ball.jpg",
          "/images/pawlo-hero.jpg",
          "/images/pawlo-burrow-plush.jpg",
        ]),
        variants_json: JSON.stringify([
          { name: "Sage Moss", colorHex: "#879B86", sku: "PW-PBL-SGE", stock: 34 },
          { name: "Warm Terracotta", colorHex: "#C26542", sku: "PW-PBL-TER", stock: 26 },
          { name: "Oat Sand", colorHex: "#DDD4C5", sku: "PW-PBL-OAT", stock: 18 },
        ] satisfies ProductVariant[]),
        specs_json: JSON.stringify([
          { label: "Dimensions", value: "95 mm diameter (ideal for small to medium-large dogs)" },
          { label: "Material", value: "100% Food-Grade Platinum Silicone (BPA & Phthalate Free)" },
          { label: "Capacity", value: "Holds up to 1 cup of standard dry kibble or training treats" },
          { label: "Care", value: "Twists open in half · Top-rack dishwasher safe" },
        ] satisfies ProductSpec[]),
        stock: 78,
        featured: 1,
        badge: "Bestseller",
        active: 1,
      },
      {
        id: "prod_meadow_snuffle",
        slug: "meadow-modular-snuffle-mat",
        name: "Meadow Modular Snuffle Mat",
        subtitle: "Organic polar fleece foraging rug — 15 min sniffing = 1 hr walk",
        description:
          "Tap into your dog's natural foraging instincts to melt away apartment boredom and separation anxiety. Hand-stitched layers of ultra-soft, dye-safe organic fleece hide treats at varying depths, backed by a heavy non-slip natural rubber base that stays put on tile or wood.",
        price_cents: 4400,
        compare_at_cents: 5200,
        category: "Enrichment",
        image_url: "/images/pawlo-snuffle-mat.svg",
        gallery_json: JSON.stringify([
          "/images/pawlo-snuffle-mat.svg",
          "/images/pawlo-hero.jpg",
          "/images/pawlo-burrow-plush.jpg",
        ]),
        variants_json: JSON.stringify([
          { name: "Meadow Oat & Sage", colorHex: "#D5CCBC", sku: "PW-MDW-OAT", stock: 24 },
          { name: "Forest Terracotta", colorHex: "#4F6457", sku: "PW-MDW-FOR", stock: 19 },
        ] satisfies ProductVariant[]),
        specs_json: JSON.stringify([
          { label: "Dimensions", value: "520 × 400 × 45 mm (rolls compactly with strap)" },
          { label: "Material", value: "OEKO-TEX Certified Polar Fleece, Natural Rubber Non-Slip Base" },
          { label: "Weight", value: "420 g" },
          { label: "Care", value: "Machine wash cold on gentle cycle, air dry" },
        ] satisfies ProductSpec[]),
        stock: 43,
        featured: 1,
        badge: "Vet Recommended",
        active: 1,
      },
      {
        id: "prod_tether_rope",
        slug: "tether-organic-cotton-tug-rope",
        name: "Tether Organic Cotton Tug Rope",
        subtitle: "Hand-braided unbleached cotton dental & interactive tug toy",
        description:
          "Crafted from tightly twisted 100% unbleached organic cotton fibers that naturally floss teeth and massage gums during interactive tug-of-war. Finished with plant-dyed end wraps and zero synthetic plastics or chemical bleaches.",
        price_cents: 2400,
        compare_at_cents: null,
        category: "Chew & Fetch",
        image_url: "/images/pawlo-tug-rope.svg",
        gallery_json: JSON.stringify([
          "/images/pawlo-tug-rope.svg",
          "/images/pawlo-burrow-plush.jpg",
        ]),
        variants_json: JSON.stringify([
          { name: "Natural Oat & Clay", colorHex: "#E3DACB", sku: "PW-TTH-OAT", stock: 45 },
          { name: "Slate & Sage", colorHex: "#6D7670", sku: "PW-TTH-SLT", stock: 31 },
        ] satisfies ProductVariant[]),
        specs_json: JSON.stringify([
          { label: "Length", value: "360 mm × 35 mm knot diameter" },
          { label: "Material", value: "100% Unbleached Organic Cotton, Non-Toxic Plant Dyes" },
          { label: "Best For", value: "Interactive tug, fetch & gentle dental flossing" },
          { label: "Care", value: "Machine wash in mesh laundry bag, air dry" },
        ] satisfies ProductSpec[]),
        stock: 76,
        featured: 1,
        badge: null,
        active: 1,
      },
      {
        id: "prod_burrow_plush",
        slug: "burrow-hide-and-seek-plush-set",
        name: "Burrow Hide-and-Seek Plush Set",
        subtitle: "4-piece interactive crinkle & squeak woodland puzzle",
        description:
          "Stuff the three soft crinkle-and-squeak woodland critters inside the textured bouclé tree trunk and watch your pup nose, dig, and pull them out again and again. Double-stitched seams and embroidered eyes ensure zero hard plastic choking hazards.",
        price_cents: 3800,
        compare_at_cents: 4400,
        category: "Enrichment",
        image_url: "/images/pawlo-burrow-plush.jpg",
        gallery_json: JSON.stringify([
          "/images/pawlo-burrow-plush.jpg",
          "/images/pawlo-burrow-plush.jpg",
        ]),
        variants_json: JSON.stringify([
          { name: "Woodland Oat", colorHex: "#C7B299", sku: "PW-BRW-WDL", stock: 22 },
          { name: "Nordic Birch", colorHex: "#E4DFD6", sku: "PW-BRW-BRC", stock: 16 },
        ] satisfies ProductVariant[]),
        specs_json: JSON.stringify([
          { label: "Set Includes", value: "1× Woven Burrow Trunk + 3× Squeaky Crinkle Critters" },
          { label: "Material", value: "Reinforced Cotton-Linen Bouclé, Recycled Polyfill" },
          { label: "Safety", value: "100% embroidered details — zero plastic buttons or beads" },
          { label: "Care", value: "Spot clean or gentle cold machine wash" },
        ] satisfies ProductSpec[]),
        stock: 38,
        featured: 1,
        badge: "Gift Favorite",
        active: 1,
      },
      {
        id: "prod_calm_lickmat",
        slug: "calm-suction-silicone-lick-mat",
        name: "Calm Suction Silicone Lick Mat",
        subtitle: "Wall-mount soothing silicone mat for baths, grooming & nail trims",
        description:
          "Spread unsweetened peanut butter, Greek yogurt, or pumpkin purée across the dual-texture hexagon and wave surface to release calming endorphins through repetitive licking. 48 rear micro-suction cups grip firmly to shower tiles, glass, or tubs.",
        price_cents: 2200,
        compare_at_cents: null,
        category: "Enrichment",
        image_url: "/images/pawlo-lick-mat.jpg",
        gallery_json: JSON.stringify([
          "/images/pawlo-lick-mat.jpg",
          "/images/pawlo-burrow-plush.jpg",
        ]),
        variants_json: JSON.stringify([
          { name: "Warm Clay", colorHex: "#C26542", sku: "PW-LCK-CLY", stock: 42 },
          { name: "Eucalyptus", colorHex: "#7C9382", sku: "PW-LCK-EUC", stock: 33 },
          { name: "Sandstone", colorHex: "#D8CFC0", sku: "PW-LCK-SND", stock: 29 },
        ] satisfies ProductVariant[]),
        specs_json: JSON.stringify([
          { label: "Dimensions", value: "200 × 200 × 12 mm" },
          { label: "Material", value: "FDA-Compliant Food-Grade Silicone (Freezer & Microwave Safe)" },
          { label: "Mounting", value: "48 industrial-grip rear suction cups for vertical tiles" },
          { label: "Care", value: "Dishwasher safe up to 220°C" },
        ] satisfies ProductSpec[]),
        stock: 104,
        featured: 1,
        badge: "Viral Hit",
        active: 1,
      },
      {
        id: "prod_orbit_cat",
        slug: "orbit-solid-wood-cat-track",
        name: "Orbit Solid Wood Cat Track",
        subtitle: "Minimalist 3-tier FSC beechwood rolling ball & feather tower",
        description:
          "Ditch neon plastic towers for a sculptural piece of cat furniture that belongs in a design-forward living room. Milled from smooth, splinter-free FSC European beechwood with three captive hardwood track balls and a replaceable natural linen-and-feather teaser wand.",
        price_cents: 3900,
        compare_at_cents: 4600,
        category: "Cat Play",
        image_url: "/images/pawlo-cat-track.jpg",
        gallery_json: JSON.stringify([
          "/images/pawlo-cat-track.jpg",
          "/images/pawlo-burrow-plush.jpg",
        ]),
        variants_json: JSON.stringify([
          { name: "Natural Beech", colorHex: "#D9C3A3", sku: "PW-ORB-BCH", stock: 21 },
          { name: "Smoked Walnut", colorHex: "#6B513E", sku: "PW-ORB-WLN", stock: 14 },
        ] satisfies ProductVariant[]),
        specs_json: JSON.stringify([
          { label: "Dimensions", value: "240 mm base × 135 mm height (plus feather wand)" },
          { label: "Material", value: "FSC Solid Beechwood, Natural Linen, Non-Slip Cork Feet" },
          { label: "Includes", value: "3 solid wood balls + 2 replaceable feather teaser wands" },
          { label: "Weight", value: "580 g (weighted base prevents tipping)" },
        ] satisfies ProductSpec[]),
        stock: 35,
        featured: 1,
        badge: "New Release",
        active: 1,
      },
    ];

    const insertStmt = db.prepare(`
      INSERT INTO products (
        id, slug, name, subtitle, description, price_cents, compare_at_cents,
        category, image_url, gallery_json, variants_json, specs_json,
        stock, featured, badge, active, created_at, updated_at
      ) VALUES (
        @id, @slug, @name, @subtitle, @description, @price_cents, @compare_at_cents,
        @category, @image_url, @gallery_json, @variants_json, @specs_json,
        @stock, @featured, @badge, @active, @created_at, @updated_at
      )
    `);

    for (const p of initialProducts) {
      insertStmt.run({ ...p, created_at: now, updated_at: now });
    }

    // Seed 2 realistic pet-parent sample orders
    const sampleOrder1Id = "ord_seed_1001";
    const sampleOrder2Id = "ord_seed_1002";
    const yesterday = new Date(Date.now() - 26 * 3600 * 1000).toISOString();
    const threeDaysAgo = new Date(Date.now() - 72 * 3600 * 1000).toISOString();

    db.prepare(`
      INSERT INTO orders (
        id, order_number, customer_name, customer_email, shipping_address_json,
        currency, subtotal_cents, shipping_cents, discount_cents, total_cents,
        promo_code, status, payment_method, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      sampleOrder1Id,
      "PW-2026-1001",
      "Hannah Brooks",
      "hannah.brooks@example.com",
      JSON.stringify({
        line1: "742 Valencia St, Apt 3A",
        city: "San Francisco",
        state: "CA",
        postalCode: "94110",
        country: "United States",
      }),
      "USD",
      7600,
      0,
      760,
      6840,
      "WELCOME10",
      "shipped",
      "card_demo",
      threeDaysAgo
    );

    db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, product_name, product_slug, variant_name,
        unit_price_cents, quantity, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "oi_seed_1",
      sampleOrder1Id,
      "prod_pebble_ball",
      "Pebble Slow-Feed Treat Ball",
      "pebble-slow-feed-treat-ball",
      "Sage Moss",
      3200,
      1,
      "/images/pawlo-pebble-ball.jpg"
    );

    db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, product_name, product_slug, variant_name,
        unit_price_cents, quantity, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "oi_seed_2",
      sampleOrder1Id,
      "prod_meadow_snuffle",
      "Meadow Modular Snuffle Mat",
      "meadow-modular-snuffle-mat",
      "Meadow Oat & Sage",
      4400,
      1,
      "/images/pawlo-snuffle-mat.svg"
    );

    db.prepare(`
      INSERT INTO orders (
        id, order_number, customer_name, customer_email, shipping_address_json,
        currency, subtotal_cents, shipping_cents, discount_cents, total_cents,
        promo_code, status, payment_method, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      sampleOrder2Id,
      "PW-2026-1002",
      "Oliver Bennett",
      "oliver.bennett@example.co.uk",
      JSON.stringify({
        line1: "28 Columbia Road",
        city: "London",
        state: "Greater London",
        postalCode: "E2 7RG",
        country: "United Kingdom",
      }),
      "USD",
      6100,
      0,
      0,
      6100,
      null,
      "paid",
      "card_demo",
      yesterday
    );

    db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, product_name, product_slug, variant_name,
        unit_price_cents, quantity, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "oi_seed_3",
      sampleOrder2Id,
      "prod_orbit_cat",
      "Orbit Solid Wood Cat Track",
      "orbit-solid-wood-cat-track",
      "Natural Beech",
      3900,
      1,
      "/images/pawlo-cat-track.jpg"
    );

    db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, product_name, product_slug, variant_name,
        unit_price_cents, quantity, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "oi_seed_4",
      sampleOrder2Id,
      "prod_calm_lickmat",
      "Calm Suction Silicone Lick Mat",
      "calm-suction-silicone-lick-mat",
      "Warm Clay",
      2200,
      1,
      "/images/pawlo-lick-mat.jpg"
    );

    db.prepare("INSERT OR IGNORE INTO subscribers (id, email, created_at) VALUES (?, ?, ?)").run(
      "sub_seed_1",
      "pup.club@example.com",
      threeDaysAgo
    );
  }

  // 2. Seed Promo Codes
  const promoCount = db.prepare("SELECT COUNT(*) as count FROM promo_codes").get() as { count: number };
  if (promoCount.count === 0) {
    const promos = [
      {
        id: "promo_welcome10",
        code: "WELCOME10",
        type: "percent",
        value: 10,
        min_order_cents: 0,
        description: "10% off your first PAWLO order",
        active: 1,
        usage_count: 3,
      },
      {
        id: "promo_freeship",
        code: "FREESHIP",
        type: "free_shipping",
        value: 0,
        min_order_cents: 0,
        description: "Complimentary Worldwide Tracked Shipping",
        active: 1,
        usage_count: 1,
      },
      {
        id: "promo_play15",
        code: "PLAY15",
        type: "fixed",
        value: 1500,
        min_order_cents: 7500,
        description: "$15 off Play Kits & orders over $75",
        active: 1,
        usage_count: 0,
      },
    ];
    const pStmt = db.prepare(`
      INSERT INTO promo_codes (id, code, type, value, min_order_cents, description, active, usage_count, created_at)
      VALUES (@id, @code, @type, @value, @min_order_cents, @description, @active, @usage_count, @created_at)
    `);
    for (const pr of promos) {
      pStmt.run({ ...pr, created_at: now });
    }
  }

  // 3. Seed Verified Pet-Parent Reviews
  const revCount = db.prepare("SELECT COUNT(*) as count FROM reviews").get() as { count: number };
  if (revCount.count === 0) {
    const daysAgo = (d: number) => new Date(Date.now() - d * 86400 * 1000).toISOString();
    const initialReviews = [
      {
        id: "rev_1",
        product_id: "prod_pebble_ball",
        author_name: "Chloe & Mochi (Shiba)",
        author_location: "Seattle, US",
        rating: 5,
        title: "Finally a treat ball that doesn't clatter on hardwood",
        body: "Most plastic treat balls sound like bowling balls in our apartment. The Pebble silicone is whisper-quiet, slows Mochi's dinner down to 20 minutes, and twists right open for the dishwasher.",
        verified_purchase: 1,
        created_at: daysAgo(11),
      },
      {
        id: "rev_2",
        product_id: "prod_pebble_ball",
        author_name: "Liam Harper",
        author_location: "Toronto, CA",
        rating: 5,
        title: "Gorgeous Sage color and zero rubbery smell",
        body: "Our mini Australian Shepherd is obsessed with it. Keeps him busy during my morning Zoom calls and actually looks nice sitting in the living room.",
        verified_purchase: 1,
        created_at: daysAgo(4),
      },
      {
        id: "rev_3",
        product_id: "prod_meadow_snuffle",
        author_name: "Emma Lindholm",
        author_location: "London, UK",
        rating: 5,
        title: "Lifesaver for rainy days in a flat",
        body: "Fifteen minutes on the Meadow mat genuinely tires our French Bulldog out more than a walk around the block. Already washed it twice on cold and the fleece looks brand new.",
        verified_purchase: 1,
        created_at: daysAgo(15),
      },
      {
        id: "rev_4",
        product_id: "prod_tether_rope",
        author_name: "Noah Kim",
        author_location: "Austin, US",
        rating: 5,
        title: "Thick, tight weave with zero fraying",
        body: "Love that it's unbleached organic cotton without harsh dyes. Added it to hit free shipping and it ended up being our golden's favorite tug toy.",
        verified_purchase: 1,
        created_at: daysAgo(9),
      },
      {
        id: "rev_5",
        product_id: "prod_burrow_plush",
        author_name: "Sofia Rossi",
        author_location: "Melbourne, AU",
        rating: 5,
        title: "Adorable Scandinavian aesthetic and tough seams",
        body: "Our dachshund loves pulling all three squirrels out of the bouclé trunk one by one. Super soft, embroidered eyes so I don't worry about choking hazards.",
        verified_purchase: 1,
        created_at: daysAgo(7),
      },
      {
        id: "rev_6",
        product_id: "prod_calm_lickmat",
        author_name: "Rachel & Milo",
        author_location: "New York, US",
        rating: 5,
        title: "Bath time went from chaos to total zen",
        body: "The suction cups actually stick to our shower tile the entire bath. A spoonful of peanut butter keeps Milo completely calm while I rinse and trim his nails.",
        verified_purchase: 1,
        created_at: daysAgo(6),
      },
      {
        id: "rev_7",
        product_id: "prod_orbit_cat",
        author_name: "Yuki Sato",
        author_location: "Vancouver, CA",
        rating: 5,
        title: "My two cats haven't left it alone all week",
        body: "So refreshing to find a cat toy made of smooth solid beechwood instead of neon plastic. Heavy enough that it never flips over even during midnight zoomies.",
        verified_purchase: 1,
        created_at: daysAgo(5),
      },
    ];

    const rStmt = db.prepare(`
      INSERT INTO reviews (id, product_id, author_name, author_location, rating, title, body, verified_purchase, created_at)
      VALUES (@id, @product_id, @author_name, @author_location, @rating, @title, @body, @verified_purchase, @created_at)
    `);
    for (const r of initialReviews) {
      rStmt.run(r);
    }
  }

  // 4. Seed Store Settings
  const defaultSettings: Record<string, string> = {
    brandName: "PAWLO",
    announcementText: "Free Tracked Shipping Over $55 · Save $15 on Play Kits With Code PLAY15",
    freeShippingThresholdCents: "5500",
    standardShippingCents: "800",
    supportEmail: "hello@pawlo.pet",
  };
  const setStmt = db.prepare("INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)");
  for (const [k, v] of Object.entries(defaultSettings)) {
    setStmt.run(k, v);
  }
}

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    dbInstance = new DatabaseSync(DB_PATH);
    initSchema(dbInstance);
    seedIfEmpty(dbInstance);
  }
  return dbInstance;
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
  created_at: string;
  updated_at: string;
  rating_avg?: number | null;
  review_count?: number | null;
}

function mapProduct(row: ProductRow): Product {
  const gallery = JSON.parse(row.gallery_json || "[]") as string[];
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    priceCents: row.price_cents,
    compareAtCents: row.compare_at_cents,
    category: row.category,
    imageUrl: row.image_url,
    gallery: gallery.length > 0 ? gallery : [row.image_url],
    variants: JSON.parse(row.variants_json || "[]"),
    specs: JSON.parse(row.specs_json || "[]"),
    stock: row.stock,
    featured: Boolean(row.featured),
    badge: row.badge,
    active: Boolean(row.active),
    ratingAvg: row.rating_avg ? Number(Number(row.rating_avg).toFixed(1)) : 5.0,
    reviewCount: Number(row.review_count ?? 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const PRODUCT_SELECT_WITH_RATINGS = `
  SELECT
    p.*,
    COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.product_id = p.id), 0) AS rating_avg,
    (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) AS review_count
  FROM products p
`;

export function listProducts(opts?: {
  category?: string;
  search?: string;
  sort?: string;
  includeInactive?: boolean;
}): Product[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (!opts?.includeInactive) {
    clauses.push("p.active = 1");
  }
  if (opts?.category && opts.category !== "All") {
    clauses.push("p.category = ?");
    params.push(opts.category);
  }
  if (opts?.search?.trim()) {
    clauses.push("(p.name LIKE ? OR p.subtitle LIKE ? OR p.description LIKE ? OR p.category LIKE ?)");
    const q = `%${opts.search.trim()}%`;
    params.push(q, q, q, q);
  }

  let orderBy = "p.featured DESC, p.created_at DESC";
  if (opts?.sort === "price-asc") orderBy = "p.price_cents ASC";
  else if (opts?.sort === "price-desc") orderBy = "p.price_cents DESC";
  else if (opts?.sort === "newest") orderBy = "p.created_at DESC";
  else if (opts?.sort === "rating") orderBy = "rating_avg DESC, review_count DESC";

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`${PRODUCT_SELECT_WITH_RATINGS} ${where} ORDER BY ${orderBy}`)
    .all(...params) as unknown as ProductRow[];

  return rows.map(mapProduct);
}

export function getProductByIdOrSlug(idOrSlug: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(`${PRODUCT_SELECT_WITH_RATINGS} WHERE p.id = ? OR p.slug = ? LIMIT 1`)
    .get(idOrSlug, idOrSlug) as unknown as ProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function createProduct(input: {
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
}): Product {
  const db = getDb();
  const now = new Date().toISOString();
  const id = `prod_${crypto.randomBytes(6).toString("hex")}`;
  const gallery = input.gallery?.length ? input.gallery : [input.imageUrl];

  db.prepare(`
    INSERT INTO products (
      id, slug, name, subtitle, description, price_cents, compare_at_cents,
      category, image_url, gallery_json, variants_json, specs_json,
      stock, featured, badge, active, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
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
    now,
    now
  );

  return getProductByIdOrSlug(id)!;
}

export function updateProduct(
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
): Product | null {
  const db = getDb();
  const existing = getProductByIdOrSlug(id);
  if (!existing) return null;

  const nextImageUrl = patch.imageUrl ?? existing.imageUrl;
  let nextGallery = patch.gallery ?? existing.gallery;
  if (!nextGallery.includes(nextImageUrl)) {
    nextGallery = [nextImageUrl, ...nextGallery];
  }

  const updated = {
    name: patch.name ?? existing.name,
    subtitle: patch.subtitle ?? existing.subtitle,
    description: patch.description ?? existing.description,
    price_cents: patch.priceCents ?? existing.priceCents,
    compare_at_cents:
      patch.compareAtCents !== undefined ? patch.compareAtCents : existing.compareAtCents,
    category: patch.category ?? existing.category,
    image_url: nextImageUrl,
    gallery_json: JSON.stringify(nextGallery),
    variants_json: JSON.stringify(patch.variants ?? existing.variants),
    specs_json: JSON.stringify(patch.specs ?? existing.specs),
    stock: patch.stock ?? existing.stock,
    featured: (patch.featured ?? existing.featured) ? 1 : 0,
    badge: patch.badge !== undefined ? patch.badge : existing.badge,
    active: (patch.active ?? existing.active) ? 1 : 0,
    updated_at: new Date().toISOString(),
  };

  db.prepare(`
    UPDATE products SET
      name = @name,
      subtitle = @subtitle,
      description = @description,
      price_cents = @price_cents,
      compare_at_cents = @compare_at_cents,
      category = @category,
      image_url = @image_url,
      gallery_json = @gallery_json,
      variants_json = @variants_json,
      specs_json = @specs_json,
      stock = @stock,
      featured = @featured,
      badge = @badge,
      active = @active,
      updated_at = @updated_at
    WHERE id = @id
  `).run({ ...updated, id: existing.id });

  return getProductByIdOrSlug(existing.id);
}

export function deleteProduct(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return Number(res.changes) > 0;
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
  created_at: string;
}

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    authorName: row.author_name,
    authorLocation: row.author_location,
    rating: row.rating,
    title: row.title,
    body: row.body,
    verifiedPurchase: Boolean(row.verified_purchase),
    createdAt: row.created_at,
  };
}

export function listReviews(productId?: string): Review[] {
  const db = getDb();
  if (productId) {
    const rows = db
      .prepare(
        `SELECT r.*, p.name as product_name
         FROM reviews r
         LEFT JOIN products p ON p.id = r.product_id
         WHERE r.product_id = ?
         ORDER BY r.created_at DESC`
      )
      .all(productId) as unknown as ReviewRow[];
    return rows.map(mapReview);
  }
  const rows = db
    .prepare(
      `SELECT r.*, p.name as product_name
       FROM reviews r
       LEFT JOIN products p ON p.id = r.product_id
       ORDER BY r.created_at DESC`
    )
    .all() as unknown as ReviewRow[];
  return rows.map(mapReview);
}

export function createReview(input: {
  productId: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  title: string;
  body: string;
}): Review {
  const db = getDb();
  const product = getProductByIdOrSlug(input.productId);
  if (!product) {
    throw new Error("Product not found");
  }

  const matchedOrder = db
    .prepare(
      `SELECT o.id FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       WHERE oi.product_id = ? AND LOWER(o.customer_name) = LOWER(?)
       LIMIT 1`
    )
    .get(product.id, input.authorName.trim());

  const id = `rev_${crypto.randomBytes(6).toString("hex")}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO reviews (
      id, product_id, author_name, author_location, rating, title, body, verified_purchase, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    product.id,
    input.authorName.trim(),
    input.authorLocation.trim() || "Worldwide",
    Math.min(5, Math.max(1, Math.round(input.rating))),
    input.title.trim(),
    input.body.trim(),
    matchedOrder ? 1 : 0,
    now
  );

  const row = db
    .prepare("SELECT r.*, p.name as product_name FROM reviews r LEFT JOIN products p ON p.id = r.product_id WHERE r.id = ?")
    .get(id) as unknown as ReviewRow;
  return mapReview(row);
}

export function deleteReview(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
  return Number(res.changes) > 0;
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
  created_at: string;
}

function mapPromo(row: PromoRow): PromoCode {
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    value: row.value,
    minOrderCents: row.min_order_cents,
    description: row.description,
    active: Boolean(row.active),
    usageCount: row.usage_count,
    createdAt: row.created_at,
  };
}

export function listPromoCodes(): PromoCode[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM promo_codes ORDER BY created_at DESC")
    .all() as unknown as PromoRow[];
  return rows.map(mapPromo);
}

export function evaluatePromoCode(
  rawCode: string,
  subtotalCents: number
): {
  valid: boolean;
  promo?: PromoCode;
  discountCents: number;
  freeShipping: boolean;
  message: string;
} {
  const db = getDb();
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, discountCents: 0, freeShipping: false, message: "Enter a promo code." };
  }

  const row = db
    .prepare("SELECT * FROM promo_codes WHERE UPPER(code) = ? LIMIT 1")
    .get(code) as unknown as PromoRow | undefined;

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

export function createPromoCode(input: {
  code: string;
  type: PromoType;
  value: number;
  minOrderCents: number;
  description: string;
}): PromoCode {
  const db = getDb();
  const id = `promo_${crypto.randomBytes(5).toString("hex")}`;
  const code = input.code.trim().toUpperCase();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO promo_codes (id, code, type, value, min_order_cents, description, active, usage_count, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, 0, ?)
  `).run(id, code, input.type, input.value, input.minOrderCents, input.description.trim(), now);
  const row = db.prepare("SELECT * FROM promo_codes WHERE id = ?").get(id) as unknown as PromoRow;
  return mapPromo(row);
}

export function togglePromoCode(id: string, active: boolean): PromoCode | null {
  const db = getDb();
  db.prepare("UPDATE promo_codes SET active = ? WHERE id = ?").run(active ? 1 : 0, id);
  const row = db.prepare("SELECT * FROM promo_codes WHERE id = ?").get(id) as unknown as PromoRow | undefined;
  return row ? mapPromo(row) : null;
}

export function deletePromoCode(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM promo_codes WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

/* ==================== STORE SETTINGS ==================== */

export function getStoreSettings(): StoreSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM store_settings").all() as unknown as {
    key: string;
    value: string;
  }[];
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

export function updateStoreSettings(patch: Partial<StoreSettings>): StoreSettings {
  const db = getDb();
  const upsert = db.prepare(
    "INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  if (patch.brandName !== undefined) upsert.run("brandName", patch.brandName);
  if (patch.announcementText !== undefined) upsert.run("announcementText", patch.announcementText);
  if (patch.freeShippingThresholdCents !== undefined) {
    upsert.run("freeShippingThresholdCents", String(patch.freeShippingThresholdCents));
  }
  if (patch.standardShippingCents !== undefined) {
    upsert.run("standardShippingCents", String(patch.standardShippingCents));
  }
  if (patch.supportEmail !== undefined) upsert.run("supportEmail", patch.supportEmail);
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
  created_at: string;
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

function hydrateOrders(db: DatabaseSync, rows: OrderRow[]): Order[] {
  const itemStmt = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
  return rows.map((r) => {
    const items = (itemStmt.all(r.id) as unknown as OrderItemRow[]).map(
      (i): OrderItem => ({
        id: i.id,
        orderId: i.order_id,
        productId: i.product_id,
        productName: i.product_name,
        productSlug: i.product_slug,
        variantName: i.variant_name,
        unitPriceCents: i.unit_price_cents,
        quantity: i.quantity,
        imageUrl: i.image_url,
      })
    );
    return {
      id: r.id,
      orderNumber: r.order_number,
      customerName: r.customer_name,
      customerEmail: r.customer_email,
      shippingAddress: JSON.parse(r.shipping_address_json) as ShippingAddress,
      currency: r.currency,
      subtotalCents: r.subtotal_cents,
      shippingCents: r.shipping_cents,
      discountCents: r.discount_cents,
      totalCents: r.total_cents,
      promoCode: r.promo_code,
      status: r.status,
      paymentMethod: r.payment_method,
      createdAt: r.created_at,
      items,
    };
  });
}

export function listOrders(): Order[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC")
    .all() as unknown as OrderRow[];
  return hydrateOrders(db, rows);
}

export function getOrderByIdOrNumber(idOrNumber: string): Order | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE id = ? OR UPPER(order_number) = UPPER(?) LIMIT 1")
    .get(idOrNumber, idOrNumber) as unknown as OrderRow | undefined;
  if (!row) return null;
  return hydrateOrders(db, [row])[0] ?? null;
}

export function lookupOrder(orderNumber: string, email?: string): Order | null {
  const order = getOrderByIdOrNumber(orderNumber.trim());
  if (!order) return null;
  if (email?.trim()) {
    if (order.customerEmail.toLowerCase() !== email.trim().toLowerCase()) {
      return null;
    }
  }
  return order;
}

export function createOrder(input: {
  customerName: string;
  customerEmail: string;
  shippingAddress: ShippingAddress;
  currency: string;
  shippingMethod?: "standard" | "priority";
  promoCode?: string | null;
  items: { productId: string; variantName: string; quantity: number }[];
}): Order {
  const db = getDb();
  const settings = getStoreSettings();
  const now = new Date().toISOString();
  const id = `ord_${crypto.randomBytes(6).toString("hex")}`;
  const seq = 1003 + Math.floor(Math.random() * 8900);
  const orderNumber = `PW-${new Date().getFullYear()}-${seq}`;

  db.exec("BEGIN");
  try {
    let subtotalCents = 0;
    const resolvedItems: {
      product: Product;
      variantName: string;
      quantity: number;
    }[] = [];

    for (const item of input.items) {
      const product = getProductByIdOrSlug(item.productId);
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
      const evalRes = evaluatePromoCode(input.promoCode, subtotalCents);
      if (evalRes.valid && evalRes.promo) {
        discountCents = evalRes.discountCents;
        if (evalRes.freeShipping && input.shippingMethod !== "priority") shippingCents = 0;
        appliedCode = evalRes.promo.code;
        db.prepare("UPDATE promo_codes SET usage_count = usage_count + 1 WHERE id = ?").run(
          evalRes.promo.id
        );
      }
    }

    const totalCents = Math.max(0, subtotalCents - discountCents + shippingCents);

    db.prepare(`
      INSERT INTO orders (
        id, order_number, customer_name, customer_email, shipping_address_json,
        currency, subtotal_cents, shipping_cents, discount_cents, total_cents,
        promo_code, status, payment_method, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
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
      "paid",
      "card_demo",
      now
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, product_name, product_slug, variant_name,
        unit_price_cents, quantity, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const decStock = db.prepare(
      "UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?"
    );

    for (const ri of resolvedItems) {
      insertItem.run(
        `oi_${crypto.randomBytes(6).toString("hex")}`,
        id,
        ri.product.id,
        ri.product.name,
        ri.product.slug,
        ri.variantName,
        ri.product.priceCents,
        ri.quantity,
        ri.product.imageUrl
      );
      decStock.run(ri.quantity, now, ri.product.id);
    }

    db.exec("COMMIT");
    return getOrderByIdOrNumber(id)!;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function updateOrderStatus(id: string, status: OrderStatus): Order | null {
  const db = getDb();
  const existing = getOrderByIdOrNumber(id);
  if (!existing) return null;
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, existing.id);
  return getOrderByIdOrNumber(existing.id);
}

/* ==================== SUBSCRIBERS ==================== */

export function listSubscribers(): Subscriber[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT id, email, created_at FROM subscribers ORDER BY created_at DESC")
    .all() as unknown as { id: string; email: string; created_at: string }[];
  return rows.map((r) => ({ id: r.id, email: r.email, createdAt: r.created_at }));
}

export function addSubscriber(email: string): { alreadySubscribed: boolean } {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const existing = db.prepare("SELECT id FROM subscribers WHERE email = ?").get(normalized);
  if (existing) {
    return { alreadySubscribed: true };
  }
  db.prepare("INSERT INTO subscribers (id, email, created_at) VALUES (?, ?, ?)").run(
    `sub_${crypto.randomBytes(6).toString("hex")}`,
    normalized,
    new Date().toISOString()
  );
  return { alreadySubscribed: false };
}

/* ==================== ANALYTICS ==================== */

export function getStoreMetrics(): AnalyticsSnapshot {
  const db = getDb();
  const rev = db
    .prepare(
      "SELECT COALESCE(SUM(total_cents), 0) as total, COUNT(*) as count FROM orders WHERE status != 'cancelled'"
    )
    .get() as { total: number; count: number };
  const prod = db
    .prepare(
      "SELECT COUNT(*) as total, SUM(CASE WHEN stock <= 10 THEN 1 ELSE 0 END) as lowStock FROM products WHERE active = 1"
    )
    .get() as { total: number; lowStock: number | null };
  const subs = db.prepare("SELECT COUNT(*) as count FROM subscribers").get() as { count: number };
  const revs = db.prepare("SELECT COUNT(*) as count FROM reviews").get() as { count: number };

  const catRows = db
    .prepare(`
      SELECT
        COALESCE(p.category, 'Other') as category,
        COALESCE(SUM(oi.unit_price_cents * oi.quantity), 0) as revenueCents,
        COALESCE(SUM(oi.quantity), 0) as units
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      LEFT JOIN products p ON p.id = oi.product_id
      WHERE o.status != 'cancelled'
      GROUP BY COALESCE(p.category, 'Other')
      ORDER BY revenueCents DESC
    `)
    .all() as unknown as { category: string; revenueCents: number; units: number }[];

  const dailyRows = db
    .prepare(`
      SELECT
        SUBSTR(created_at, 1, 10) as date,
        COALESCE(SUM(total_cents), 0) as revenueCents,
        COUNT(*) as orders
      FROM orders
      WHERE status != 'cancelled'
      GROUP BY SUBSTR(created_at, 1, 10)
      ORDER BY date ASC
      LIMIT 14
    `)
    .all() as unknown as { date: string; revenueCents: number; orders: number }[];

  return {
    totalRevenueCents: rev.total,
    orderCount: rev.count,
    averageOrderValueCents: rev.count > 0 ? Math.round(rev.total / rev.count) : 0,
    activeProducts: prod.total,
    lowStockCount: prod.lowStock ?? 0,
    subscriberCount: subs.count,
    reviewCount: revs.count,
    revenueByCategory: catRows,
    dailyRevenue: dailyRows,
  };
}
