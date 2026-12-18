# KOVA — Cross-Border DTC Independent Store (Full-Stack Platform)

A production-structured Direct-to-Consumer (DTC) e-commerce platform built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **SQLite (`node:sqlite`)**.

## Storefront Features

- **Editorial Brand Storefront (`/`, `/shop`, `/story`, `/faq`)**: Full-bleed studio hero, lookbook storytelling, live category filtering, keyword search, sorting (`Featured`, `Top Rated`, `Price`), multi-currency switcher (`USD` / `EUR` / `GBP`), and Quick Add.
- **Product Detail Page (`/products/[slug]`)**: Multi-image gallery with fullscreen lightbox zoom, variant finish swatches & SKUs, live inventory status, verified customer reviews & submission form, and `schema.org/Product` JSON-LD structured data.
- **Wishlist (`/wishlist`) & Smart Cart Drawer**: `localStorage`-backed saved objects and shopping bag with dynamic Free Worldwide Shipping progress bar and 1-click "Frequently Paired With" cross-sell recommendations.
- **Cross-Border Checkout (`/checkout`) & Order Tracking (`/track`, `/orders/[orderNumber]`)**: International shipping form, live SQLite promo code validation (`WELCOME10`, `FREESHIP`, `STUDIO25`), atomic inventory deduction, and self-serve order status tracking.
- **SEO Ready**: Dynamic `/sitemap.xml`, `/robots.txt`, per-route metadata, and custom editorial 404/error/loading states.

## Merchant Admin Portal (`/admin`)

- Cookie-authenticated dashboard (demo passcode: `kova-admin`, configurable via `ADMIN_PASSWORD`).
- **Analytics**: Gross Revenue, Order Count, Average Order Value (AOV), Daily Revenue trend chart, and Revenue by Collection breakdown.
- **Catalog & Variant Management**: Full CRUD, multi-variant finish/SKU/stock editor, technical specifications editor, and local image upload (`/api/upload`).
- **Order Fulfillment & CSV Export**: One-click status updates (`pending` → `paid` → `shipped` → `delivered`) and RFC-4180 CSV export for orders & subscribers (`/api/admin/export`).
- **Promo Code Engine**: Create, toggle active/paused, and delete percentage, fixed-amount, or free-shipping discount codes with minimum spend rules.
- **Live Storefront Settings & Moderation**: Edit top announcement bar copy, free shipping threshold, flat shipping rate, support email, and moderate customer reviews.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for the merchant dashboard.
