"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Heart, Plus, Star } from "lucide-react";
import { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/format";
import { QuickViewModal } from "./QuickViewModal";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, currency, toggleWishlist, isWishlisted } = useStore();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const defaultVariant = product.variants[0]?.name || "Standard";
  const saved = isWishlisted(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantName: defaultVariant,
      priceCents: product.priceCents,
      imageUrl: product.imageUrl,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id, product.name);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  return (
    <>
      <Link href={`/products/${product.slug}`} className="group block">
        <div className="relative aspect-[4/5] bg-surface overflow-hidden border border-line/60 mb-3.5">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />

          {/* Editorial Badge */}
          {product.badge && (
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-canvas/90 backdrop-blur-sm text-[10px] uppercase tracking-[0.14em] text-ink border border-line/80">
              {product.badge}
            </span>
          )}

          {/* Top-Right Action Stack: Wishlist + Quick View */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm border transition ${
                saved
                  ? "bg-ink text-canvas border-ink"
                  : "bg-canvas/85 text-ink/75 border-line/80 hover:text-accent hover:bg-canvas"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleQuickView}
              aria-label={`Quick view ${product.name}`}
              className="w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm bg-canvas/85 text-ink/75 border border-line/80 hover:text-ink hover:bg-canvas opacity-0 group-hover:opacity-100 transition"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {product.stock <= 0 && (
            <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-ink text-canvas text-[10px] uppercase tracking-[0.14em]">
              Sold Out
            </span>
          )}

          {/* Quick Add Button */}
          {product.stock > 0 && (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="absolute bottom-3 left-3 right-3 py-2.5 px-4 bg-canvas/95 backdrop-blur-sm text-ink text-[11px] uppercase tracking-[0.14em] font-medium border border-line/80 flex items-center justify-center gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-ink hover:text-canvas hover:border-ink"
            >
              <Plus className="w-3.5 h-3.5" />
              Quick Add · {defaultVariant}
            </button>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-medium text-ink group-hover:text-accent transition leading-snug">
              {product.name}
            </h3>
            <div className="text-right shrink-0">
              <span className="text-sm font-medium text-ink">
                {formatMoney(product.priceCents, currency)}
              </span>
              {product.compareAtCents && product.compareAtCents > product.priceCents && (
                <span className="ml-1.5 text-xs text-muted line-through">
                  {formatMoney(product.compareAtCents, currency)}
                </span>
              )}
            </div>
          </div>

          <p className="text-xs text-muted line-clamp-1">{product.subtitle}</p>

          {/* Swatches + Rating */}
          <div className="flex items-center justify-between pt-1.5">
            {product.variants.length > 0 ? (
              <div className="flex items-center gap-1.5">
                {product.variants.map((v) => (
                  <span
                    key={v.sku}
                    title={v.name}
                    className="w-3 h-3 rounded-full border border-ink/20"
                    style={{ backgroundColor: v.colorHex }}
                  />
                ))}
                <span className="text-[11px] text-muted ml-1">
                  {product.variants.length} {product.variants.length === 1 ? "finish" : "finishes"}
                </span>
              </div>
            ) : (
              <span />
            )}

            {product.reviewCount > 0 && (
              <div className="flex items-center gap-1 text-[11px] text-muted">
                <Star className="w-3 h-3 fill-accent text-accent" />
                <span className="text-ink font-medium">{product.ratingAvg.toFixed(1)}</span>
                <span>({product.reviewCount})</span>
              </div>
            )}
          </div>
        </div>
      </Link>

      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
}
