"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Expand,
  Globe,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/format";

export function ProductDetailClient({ product }: { product: Product }) {
  const { addItem, currency, toggleWishlist, isWishlisted } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const gallery = product.gallery.length > 0 ? product.gallery : [product.imageUrl];
  const currentImage = gallery[activeImageIdx] || product.imageUrl;

  const selectedVariant = product.variants[selectedVariantIdx] ?? {
    name: "Standard",
    colorHex: "#201F1D",
    sku: "KV-STD",
    stock: product.stock,
  };

  const isOutOfStock = product.stock <= 0;
  const saved = isWishlisted(product.id);

  const handleAddToBag = () => {
    if (isOutOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        variantName: selectedVariant.name,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
      },
      quantity
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-7 space-y-3.5">
          <div
            onClick={() => setLightboxOpen(true)}
            className="group relative aspect-[4/5] bg-surface border border-line overflow-hidden cursor-zoom-in"
          >
            <img
              src={currentImage}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-canvas/90 backdrop-blur-sm border border-line text-[10px] uppercase tracking-[0.16em] text-ink">
                {product.badge}
              </span>
            )}
            <span className="absolute bottom-4 right-4 p-2 bg-canvas/85 backdrop-blur-sm border border-line text-ink opacity-80 group-hover:opacity-100 transition">
              <Expand className="w-4 h-4" />
            </span>
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[4/3] overflow-hidden border transition ${
                    idx === activeImageIdx
                      ? "border-ink ring-1 ring-ink"
                      : "border-line opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Product Info */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-7">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted">
            <Link href="/" className="hover:text-ink transition">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/shop?category=${encodeURIComponent(product.category)}`}
              className="hover:text-ink transition"
            >
              {product.category}
            </Link>
          </nav>

          <div className="space-y-2.5">
            <h1 className="editorial-heading text-3xl sm:text-4xl text-ink leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-muted">{product.subtitle}</p>

            {/* Rating summary link */}
            {product.reviewCount > 0 && (
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink transition pt-0.5"
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 ${
                        n <= Math.round(product.ratingAvg)
                          ? "fill-accent text-accent"
                          : "text-line"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-ink font-medium">{product.ratingAvg.toFixed(1)}</span>
                <span>({product.reviewCount} reviews)</span>
              </a>
            )}

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-medium text-ink">
                {formatMoney(product.priceCents, currency)}
              </span>
              {product.compareAtCents && product.compareAtCents > product.priceCents && (
                <span className="text-sm text-muted line-through">
                  {formatMoney(product.compareAtCents, currency)}
                </span>
              )}
              <span className="text-xs text-forest ml-auto">
                {isOutOfStock ? "Out of stock" : `${product.stock} in stock · Ready to ship`}
              </span>
            </div>
          </div>

          <p className="text-sm text-ink/80 leading-relaxed border-t border-line pt-6">
            {product.description}
          </p>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.14em] text-muted">
                  Finish: <strong className="text-ink font-medium">{selectedVariant.name}</strong>
                </span>
                <span className="text-muted font-mono text-[11px]">SKU: {selectedVariant.sku}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v, idx) => {
                  const active = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`flex items-center gap-2.5 px-3.5 py-2 border text-xs transition ${
                        active
                          ? "border-ink bg-white text-ink font-medium"
                          : "border-line bg-transparent text-muted hover:border-ink/50"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-ink/20 shrink-0"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      {v.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity, Add to Bag & Wishlist */}
          <div className="flex items-stretch gap-2.5 pt-2">
            <div className="inline-flex items-center border border-line bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-3 text-muted hover:text-ink transition"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 text-sm font-medium text-ink min-w-[28px] text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="px-3 py-3 text-muted hover:text-ink transition"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToBag}
              className="flex-1 py-3.5 px-5 bg-ink text-canvas text-xs uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-2 hover:bg-ink/90 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  {isOutOfStock ? "Sold Out" : "Add to Bag"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id, product.name)}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              className={`px-3.5 border transition flex items-center justify-center ${
                saved
                  ? "border-ink bg-ink text-canvas"
                  : "border-line bg-white text-ink hover:border-ink"
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
            </button>
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-3 py-5 border-y border-line text-center">
            <div className="space-y-1">
              <Globe className="w-4 h-4 mx-auto text-accent" />
              <p className="text-[11px] text-ink font-medium">Tracked Air</p>
              <p className="text-[10px] text-muted">Free over $55</p>
            </div>
            <div className="space-y-1">
              <ShieldCheck className="w-4 h-4 mx-auto text-accent" />
              <p className="text-[11px] text-ink font-medium">BPA-Free</p>
              <p className="text-[10px] text-muted">Pet-safe certified</p>
            </div>
            <div className="space-y-1">
              <RotateCcw className="w-4 h-4 mx-auto text-accent" />
              <p className="text-[11px] text-ink font-medium">30-Day Guarantee</p>
              <p className="text-[10px] text-muted">Happy Pet returns</p>
            </div>
          </div>

          {/* Technical Specs */}
          {product.specs.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-[11px] uppercase tracking-[0.16em] text-muted font-medium">
                Specifications
              </h2>
              <dl className="divide-y divide-line border-y border-line text-xs">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-muted shrink-0">{spec.label}</dt>
                    <dd className="text-ink text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/90 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 p-2 text-canvas/80 hover:text-canvas"
            aria-label="Close zoom view"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={currentImage}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
