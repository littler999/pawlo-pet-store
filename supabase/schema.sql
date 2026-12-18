-- ============================================================
-- PAWLO DTC Pet Enrichment Store — Supabase PostgreSQL Schema
-- Run once in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================

-- 1. Products
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  compare_at_cents INTEGER,
  category TEXT NOT NULL,
  image_url TEXT NOT NULL,
  gallery_json TEXT NOT NULL DEFAULT '[]',
  variants_json TEXT NOT NULL DEFAULT '[]',
  specs_json TEXT NOT NULL DEFAULT '[]',
  stock INTEGER NOT NULL DEFAULT 25 CHECK (stock >= 0),
  featured INTEGER NOT NULL DEFAULT 0,
  badge TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_active_category ON public.products (active, category);
CREATE INDEX IF NOT EXISTS idx_products_featured_created ON public.products (featured DESC, created_at DESC);

-- 2. Orders
CREATE TABLE IF NOT EXISTS public.orders (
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status);

-- 3. Order Items
CREATE TABLE IF NOT EXISTS public.order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  product_slug TEXT NOT NULL,
  variant_name TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  image_url TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items (product_id);

-- 4. Subscribers
CREATE TABLE IF NOT EXISTS public.subscribers (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_location TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  verified_purchase INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews (product_id, created_at DESC);

-- 6. Promo Codes
CREATE TABLE IF NOT EXISTS public.promo_codes (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL,
  value INTEGER NOT NULL,
  min_order_cents INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  usage_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Store Settings
CREATE TABLE IF NOT EXISTS public.store_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Enable Row Level Security on all tables so direct anon client access is locked down
-- (Server-side Next.js API routes connect via DATABASE_URL with full privileges)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- Initial Seed Data (Idempotent — safe to re-run)
-- ============================================================

INSERT INTO public.products (
  id, slug, name, subtitle, description, price_cents, compare_at_cents,
  category, image_url, gallery_json, variants_json, specs_json,
  stock, featured, badge, active
) VALUES
(
  'prod_pebble_ball',
  'pebble-slow-feed-treat-ball',
  'Pebble Slow-Feed Treat Ball',
  'BPA-free silicone rolling puzzle for calm meals & solo play',
  'Engineered with internal baffle chambers that gently pace kibble and freeze-dried treats as your dog nudges and rolls it across the floor. Molded from soft-touch, food-grade platinum silicone that is whisper-quiet on hardwood floors and top-rack dishwasher safe.',
  3200, 3800, 'Enrichment', '/images/pawlo-pebble-ball.jpg',
  '["/images/pawlo-pebble-ball.jpg","/images/pawlo-hero.jpg","/images/pawlo-burrow-plush.jpg"]',
  '[{"name":"Sage Moss","colorHex":"#879B86","sku":"PW-PBL-SGE","stock":34},{"name":"Warm Terracotta","colorHex":"#C26542","sku":"PW-PBL-TER","stock":26},{"name":"Oat Sand","colorHex":"#DDD4C5","sku":"PW-PBL-OAT","stock":18}]',
  '[{"label":"Dimensions","value":"95 mm diameter (ideal for small to medium-large dogs)"},{"label":"Material","value":"100% Food-Grade Platinum Silicone (BPA & Phthalate Free)"},{"label":"Capacity","value":"Holds up to 1 cup of standard dry kibble or training treats"},{"label":"Care","value":"Twists open in half · Top-rack dishwasher safe"}]',
  78, 1, 'Bestseller', 1
),
(
  'prod_meadow_snuffle',
  'meadow-modular-snuffle-mat',
  'Meadow Modular Snuffle Mat',
  'Organic polar fleece foraging rug — 15 min sniffing = 1 hr walk',
  'Tap into your dog''s natural foraging instincts to melt away apartment boredom and separation anxiety. Hand-stitched layers of ultra-soft, dye-safe organic fleece hide treats at varying depths, backed by a heavy non-slip natural rubber base that stays put on tile or wood.',
  4400, 5200, 'Enrichment', '/images/pawlo-snuffle-mat.svg',
  '["/images/pawlo-snuffle-mat.svg","/images/pawlo-hero.jpg","/images/pawlo-burrow-plush.jpg"]',
  '[{"name":"Meadow Oat & Sage","colorHex":"#D5CCBC","sku":"PW-MDW-OAT","stock":24},{"name":"Forest Terracotta","colorHex":"#4F6457","sku":"PW-MDW-FOR","stock":19}]',
  '[{"label":"Dimensions","value":"520 × 400 × 45 mm (rolls compactly with strap)"},{"label":"Material","value":"OEKO-TEX Certified Polar Fleece, Natural Rubber Non-Slip Base"},{"label":"Weight","value":"420 g"},{"label":"Care","value":"Machine wash cold on gentle cycle, air dry"}]',
  43, 1, 'Vet Recommended', 1
),
(
  'prod_tether_rope',
  'tether-organic-cotton-tug-rope',
  'Tether Organic Cotton Tug Rope',
  'Hand-braided unbleached cotton dental & interactive tug toy',
  'Crafted from tightly twisted 100% unbleached organic cotton fibers that naturally floss teeth and massage gums during interactive tug-of-war. Finished with plant-dyed end wraps and zero synthetic plastics or chemical bleaches.',
  2400, NULL, 'Chew & Fetch', '/images/pawlo-tug-rope.svg',
  '["/images/pawlo-tug-rope.svg","/images/pawlo-burrow-plush.jpg"]',
  '[{"name":"Natural Oat & Clay","colorHex":"#E3DACB","sku":"PW-TTH-OAT","stock":45},{"name":"Slate & Sage","colorHex":"#6D7670","sku":"PW-TTH-SLT","stock":31}]',
  '[{"label":"Length","value":"360 mm × 35 mm knot diameter"},{"label":"Material","value":"100% Unbleached Organic Cotton, Non-Toxic Plant Dyes"},{"label":"Best For","value":"Interactive tug, fetch & gentle dental flossing"},{"label":"Care","value":"Machine wash in mesh laundry bag, air dry"}]',
  76, 1, NULL, 1
),
(
  'prod_burrow_plush',
  'burrow-hide-and-seek-plush-set',
  'Burrow Hide-and-Seek Plush Set',
  '4-piece interactive crinkle & squeak woodland puzzle',
  'Stuff the three soft crinkle-and-squeak woodland critters inside the textured bouclé tree trunk and watch your pup nose, dig, and pull them out again and again. Double-stitched seams and embroidered eyes ensure zero hard plastic choking hazards.',
  3800, 4400, 'Enrichment', '/images/pawlo-burrow-plush.jpg',
  '["/images/pawlo-burrow-plush.jpg","/images/pawlo-hero.jpg"]',
  '[{"name":"Woodland Oat","colorHex":"#C7B299","sku":"PW-BRW-WDL","stock":22},{"name":"Nordic Birch","colorHex":"#E4DFD6","sku":"PW-BRW-BRC","stock":16}]',
  '[{"label":"Set Includes","value":"1× Woven Burrow Trunk + 3× Squeaky Crinkle Critters"},{"label":"Material","value":"Reinforced Cotton-Linen Bouclé, Recycled Polyfill"},{"label":"Safety","value":"100% embroidered details — zero plastic buttons or beads"},{"label":"Care","value":"Spot clean or gentle cold machine wash"}]',
  38, 1, 'Gift Favorite', 1
),
(
  'prod_calm_lickmat',
  'calm-suction-silicone-lick-mat',
  'Calm Suction Silicone Lick Mat',
  'Wall-mount soothing silicone mat for baths, grooming & nail trims',
  'Spread unsweetened peanut butter, Greek yogurt, or pumpkin purée across the dual-texture hexagon and wave surface to release calming endorphins through repetitive licking. 48 rear micro-suction cups grip firmly to shower tiles, glass, or tubs.',
  2200, NULL, 'Enrichment', '/images/pawlo-lick-mat.jpg',
  '["/images/pawlo-lick-mat.jpg","/images/pawlo-burrow-plush.jpg"]',
  '[{"name":"Warm Clay","colorHex":"#C26542","sku":"PW-LCK-CLY","stock":42},{"name":"Eucalyptus","colorHex":"#7C9382","sku":"PW-LCK-EUC","stock":33},{"name":"Sandstone","colorHex":"#D8CFC0","sku":"PW-LCK-SND","stock":29}]',
  '[{"label":"Dimensions","value":"200 × 200 × 12 mm"},{"label":"Material","value":"FDA-Compliant Food-Grade Silicone (Freezer & Microwave Safe)"},{"label":"Mounting","value":"48 industrial-grip rear suction cups for vertical tiles"},{"label":"Care","value":"Dishwasher safe up to 220°C"}]',
  104, 1, 'Viral Hit', 1
),
(
  'prod_orbit_cat',
  'orbit-solid-wood-cat-track',
  'Orbit Solid Wood Cat Track',
  'Minimalist 3-tier FSC beechwood rolling ball & feather tower',
  'Ditch neon plastic towers for a sculptural piece of cat furniture that belongs in a design-forward living room. Milled from smooth, splinter-free FSC European beechwood with three captive hardwood track balls and a replaceable natural linen-and-feather teaser wand.',
  3900, 4600, 'Cat Play', '/images/pawlo-cat-track.jpg',
  '["/images/pawlo-cat-track.jpg","/images/pawlo-burrow-plush.jpg"]',
  '[{"name":"Natural Beech","colorHex":"#D9C3A3","sku":"PW-ORB-BCH","stock":21},{"name":"Smoked Walnut","colorHex":"#6B513E","sku":"PW-ORB-WLN","stock":14}]',
  '[{"label":"Dimensions","value":"240 mm base × 135 mm height (plus feather wand)"},{"label":"Material","value":"FSC Solid Beechwood, Natural Linen, Non-Slip Cork Feet"},{"label":"Includes","value":"3 solid wood balls + 2 replaceable feather teaser wands"},{"label":"Weight","value":"580 g (weighted base prevents tipping)"}]',
  35, 1, 'New Release', 1
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.promo_codes (id, code, type, value, min_order_cents, description, active, usage_count) VALUES
  ('promo_welcome10', 'WELCOME10', 'percent', 10, 0, '10% off your first PAWLO order', 1, 3),
  ('promo_freeship', 'FREESHIP', 'free_shipping', 0, 0, 'Complimentary Worldwide Tracked Shipping', 1, 1),
  ('promo_play15', 'PLAY15', 'fixed', 1500, 7500, '$15 off Play Kits & orders over $75', 1, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.store_settings (key, value) VALUES
  ('brandName', 'PAWLO'),
  ('announcementText', 'Free Tracked Shipping Over $55 · Save $15 on Play Kits With Code PLAY15'),
  ('freeShippingThresholdCents', '5500'),
  ('standardShippingCents', '800'),
  ('supportEmail', 'hello@pawlo.pet')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.reviews (id, product_id, author_name, author_location, rating, title, body, verified_purchase) VALUES
  ('rev_1', 'prod_pebble_ball', 'Chloe & Mochi (Shiba)', 'Seattle, US', 5, 'Finally a treat ball that doesn''t clatter on hardwood', 'Most plastic treat balls sound like bowling balls in our apartment. The Pebble silicone is whisper-quiet, slows Mochi''s dinner down to 20 minutes, and twists right open for the dishwasher.', 1),
  ('rev_2', 'prod_pebble_ball', 'Liam Harper', 'Toronto, CA', 5, 'Gorgeous Sage color and zero rubbery smell', 'Our mini Australian Shepherd is obsessed with it. Keeps him busy during my morning Zoom calls and actually looks nice sitting in the living room.', 1),
  ('rev_3', 'prod_meadow_snuffle', 'Emma Lindholm', 'London, UK', 5, 'Lifesaver for rainy days in a flat', 'Fifteen minutes on the Meadow mat genuinely tires our French Bulldog out more than a walk around the block. Already washed it twice on cold and the fleece looks brand new.', 1),
  ('rev_4', 'prod_tether_rope', 'Noah Kim', 'Austin, US', 5, 'Thick, tight weave with zero fraying', 'Love that it''s unbleached organic cotton without harsh dyes. Added it to hit free shipping and it ended up being our golden''s favorite tug toy.', 1),
  ('rev_5', 'prod_burrow_plush', 'Sofia Rossi', 'Melbourne, AU', 5, 'Adorable Scandinavian aesthetic and tough seams', 'Our dachshund loves pulling all three squirrels out of the bouclé trunk one by one. Super soft, embroidered eyes so I don''t worry about choking hazards.', 1),
  ('rev_6', 'prod_calm_lickmat', 'Rachel & Milo', 'New York, US', 5, 'Bath time went from chaos to total zen', 'The suction cups actually stick to our shower tile the entire bath. A spoonful of peanut butter keeps Milo completely calm while I rinse and trim his nails.', 1),
  ('rev_7', 'prod_orbit_cat', 'Yuki Sato', 'Vancouver, CA', 5, 'My two cats haven''t left it alone all week', 'So refreshing to find a cat toy made of smooth solid beechwood instead of neon plastic. Heavy enough that it never flips over even during midnight zoomies.', 1)
ON CONFLICT (id) DO NOTHING;
