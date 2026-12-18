"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Star, X } from "lucide-react";
import { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/format";

export function QuickViewModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addItem, currency } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);

  const variant = product.variants[selectedIdx] ?? {
    name: "Standard",
    colorHex: "#201F1D",
    sku: "KV-STD",
    stock: product.stock,
  };

  const handleAdd = () => {
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantName: variant.name,
      priceCents: product.priceCents,
      imageUrl: product.imageUrl,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-canvas border border-line w-full max-w-3xl grid grid-cols-1 md:grid-cols-12 overflow-hidden shadow-2xl animate-fade-in"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 z-10 p-1.5 bg-canvas/90 border border-line text-muted hover:text-ink transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="md:col-span-6 aspect-[4/5] md:aspect-auto bg-surface border-b md:border-b-0 md:border-r border-line">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              {product.category}
            </p>
            <h2 className="editorial-heading text-2xl sm:text-3xl text-ink leading-tight">
              {product.name}
            </h2>
            <p className="text-xs text-muted">{product.subtitle}</p>

            <div className="flex items-center gap-3 pt-1">
              <span className="text-xl font-medium text-ink">
                {formatMoney(product.priceCents, currency)}
              </span>
              {product.compareAtCents && product.compareAtCents > product.priceCents && (
                <span className="text-xs text-muted line-through">
                  {formatMoney(product.compareAtCents, currency)}
                </span>
              )}
              {product.reviewCount > 0 && (
                <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted">
                  <Star className="w-3.5 h-3.5 fill-accent text-accent" />
                  <strong className="text-ink">{product.ratingAvg.toFixed(1)}</strong> (
                  {product.reviewCount})
                </span>
              )}
            </div>

            <p className="text-xs text-ink/75 leading-relaxed line-clamp-3 pt-2 border-t border-line">
              {product.description}
            </p>

            {product.variants.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
                  Finish: <span className="text-ink font-medium">{variant.name}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs transition ${
                        idx === selectedIdx
                          ? "border-ink bg-white text-ink font-medium"
                          : "border-line text-muted hover:border-ink/50"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-ink/20"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAdd}
              className="w-full py-3 bg-ink text-canvas text-xs uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-2 hover:bg-ink/90 disabled:opacity-40"
            >
              <ShoppingBag className="w-4 h-4" />
              {product.stock <= 0 ? "Sold Out" : "Add to Bag"}
            </button>
            <Link
              href={`/products/${product.slug}`}
              onClick={onClose}
              className="w-full py-2.5 border border-line text-ink text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-1.5 hover:border-ink transition"
            >
              Full Specifications &amp; Reviews
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
