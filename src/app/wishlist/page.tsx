"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Product } from "@/lib/types";
import { formatMoney } from "@/lib/format";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addItem, currency } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, []);

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
      <div className="space-y-2 border-b border-line pb-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Curated Selection</p>
        <h1 className="editorial-heading text-4xl text-ink">
          Saved Objects ({savedProducts.length})
        </h1>
      </div>

      {loading ? (
        <p className="text-sm text-muted py-12">Loading saved objects...</p>
      ) : savedProducts.length === 0 ? (
        <div className="py-20 text-center border border-line bg-surface/40 space-y-4">
          <Heart className="w-8 h-8 text-muted mx-auto" />
          <p className="editorial-heading text-2xl text-ink">No saved objects yet</p>
          <p className="text-sm text-muted max-w-sm mx-auto">
            Tap the heart icon on any piece in the collection to curate your personal studio moodboard.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-[0.16em]"
          >
            Explore Collection
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {savedProducts.map((product) => {
            const defaultVariant = product.variants[0]?.name || "Standard";
            return (
              <div key={product.id} className="bg-white border border-line flex flex-col">
                <Link
                  href={`/products/${product.slug}`}
                  className="aspect-[4/5] bg-surface overflow-hidden block"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-[1.03] transition duration-500"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${product.slug}`}
                        className="text-sm font-medium text-ink hover:underline"
                      >
                        {product.name}
                      </Link>
                      <span className="text-sm font-medium text-ink">
                        {formatMoney(product.priceCents, currency)}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-1">{product.subtitle}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() =>
                        addItem({
                          productId: product.id,
                          slug: product.slug,
                          name: product.name,
                          variantName: defaultVariant,
                          priceCents: product.priceCents,
                          imageUrl: product.imageUrl,
                        })
                      }
                      className="flex-1 py-2.5 bg-ink text-canvas text-[11px] uppercase tracking-[0.14em] flex items-center justify-center gap-1.5 hover:bg-ink/90 disabled:opacity-40"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Move to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id, product.name)}
                      className="px-3 border border-line text-muted hover:text-accent hover:border-accent transition"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
