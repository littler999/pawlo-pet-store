"use client";

import React from "react";
import Link from "next/link";
import { Check, ShoppingBag, Sparkles } from "lucide-react";
import { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/format";

interface PlayKitDef {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  heroImage: string;
  promoHint: string;
  productIds: string[];
}

const KITS: PlayKitDef[] = [
  {
    id: "calm-play-starter",
    tag: "Kit 01 · Bestseller Bundle",
    title: "The Calm Play Starter Kit",
    subtitle:
      "Everything a new puppy or energetic apartment dog needs for calm meals, stress-free baths, and healthy tug-of-war.",
    heroImage: "/images/pawlo-hero.jpg",
    promoHint: "Save $15 automatically with code PLAY15 + Free Worldwide Shipping",
    productIds: ["prod_pebble_ball", "prod_calm_lickmat", "prod_tether_rope"],
  },
  {
    id: "apartment-enrichment",
    tag: "Kit 02 · Mental Stimulation",
    title: "The Apartment Enrichment Set",
    subtitle:
      "Designed for rainy days and solo work-from-home hours—combines foraging, nose-work plush hiding, and slow-feed puzzling.",
    heroImage: "/images/pawlo-burrow-plush.jpg",
    promoHint: "Save $15 automatically with code PLAY15 + Free Worldwide Shipping",
    productIds: ["prod_meadow_snuffle", "prod_burrow_plush", "prod_pebble_ball"],
  },
];

export function StudioSetsClient({ products }: { products: Product[] }) {
  const { addItem, currency, showToast } = useStore();

  const handleAddBundle = (bundleProducts: Product[], title: string) => {
    for (const p of bundleProducts) {
      if (p.stock > 0) {
        addItem({
          productId: p.id,
          slug: p.slug,
          name: p.name,
          variantName: p.variants[0]?.name || "Standard",
          priceCents: p.priceCents,
          imageUrl: p.imageUrl,
        });
      }
    }
    showToast(`Added ${title} (${bundleProducts.length} toys) — use PLAY15 for $15 off`);
  };

  return (
    <div className="space-y-16">
      {KITS.map((kit, idx) => {
        const items = kit.productIds
          .map((id) => products.find((p) => p.id === id))
          .filter((p): p is Product => Boolean(p));

        if (items.length === 0) return null;

        const combinedCents = items.reduce((s, p) => s + p.priceCents, 0);
        const withPlay15 = Math.max(0, combinedCents - 1500);

        return (
          <section
            key={kit.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border border-line bg-white p-6 sm:p-8 lg:p-10"
          >
            <div
              className={`lg:col-span-6 aspect-[16/11] overflow-hidden border border-line bg-surface ${
                idx % 2 === 1 ? "lg:order-2" : ""
              }`}
            >
              <img
                src={kit.heroImage}
                alt={kit.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className={`lg:col-span-6 space-y-6 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.2em] text-accent">{kit.tag}</p>
                <h2 className="editorial-heading text-3xl sm:text-4xl text-ink">{kit.title}</h2>
                <p className="text-sm text-muted leading-relaxed">{kit.subtitle}</p>
              </div>

              <div className="divide-y divide-line border-y border-line">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    className="py-3 flex items-center gap-3.5 group"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-12 h-14 object-cover border border-line bg-surface shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink group-hover:text-accent transition truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted">{item.variants[0]?.name || "Standard"}</p>
                    </div>
                    <span className="text-xs font-medium text-ink shrink-0">
                      {formatMoney(item.priceCents, currency)}
                    </span>
                  </Link>
                ))}
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-[0.14em] text-muted block">
                      Complete Play Kit ({items.length} Toys)
                    </span>
                    <div className="flex items-baseline gap-2.5 mt-0.5">
                      <span className="text-2xl font-medium text-ink">
                        {formatMoney(withPlay15, currency)}
                      </span>
                      <span className="text-sm text-muted line-through">
                        {formatMoney(combinedCents, currency)}
                      </span>
                      <span className="text-xs text-forest font-medium">with PLAY15</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-forest bg-forest/5 border border-forest/15 px-3.5 py-2">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{kit.promoHint}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddBundle(items, kit.title)}
                  className="w-full py-3.5 px-6 bg-ink text-canvas text-xs uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-2 hover:bg-ink/90 transition"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add Complete Play Kit to Bag
                </button>

                <div className="flex items-center gap-4 text-[11px] text-muted pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-forest" /> Free Tracked Shipping
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-forest" /> 30-Day Happy Pet Guarantee
                  </span>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
