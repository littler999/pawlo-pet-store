"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/format";
import { Product } from "@/lib/types";

export function CartDrawer() {
  const {
    items,
    cartOpen,
    setCartOpen,
    currency,
    subtotalCents,
    updateQuantity,
    removeItem,
    addItem,
    settings,
  } = useStore();

  const [upsells, setUpsells] = useState<Product[]>([]);

  useEffect(() => {
    if (!cartOpen) return;
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.products)) {
          setUpsells(d.products);
        }
      })
      .catch(() => {});
  }, [cartOpen]);

  if (!cartOpen) return null;

  const threshold = settings.freeShippingThresholdCents || 5500;
  const remainingForFreeShipping = Math.max(0, threshold - subtotalCents);
  const progressPct = Math.min(100, Math.round((subtotalCents / Math.max(1, threshold)) * 100));

  const inCartIds = new Set(items.map((i) => i.productId));
  const recommended = upsells.filter((p) => !inCartIds.has(p.id) && p.stock > 0).slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-canvas h-full flex flex-col shadow-2xl border-l border-line">
        {/* Header */}
        <div className="px-6 py-5 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-ink" />
            <h2 className="text-xs uppercase tracking-[0.16em] font-medium text-ink">
              Your Bag ({items.reduce((a, b) => a + b.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-1.5 text-muted hover:text-ink transition"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3.5 bg-surface/80 border-b border-line">
          <p className="text-xs text-ink/80 mb-2">
            {remainingForFreeShipping === 0 ? (
              <span className="text-forest font-medium">
                You&apos;ve unlocked complimentary Express Worldwide Shipping.
              </span>
            ) : (
              <>
                Add{" "}
                <span className="font-medium text-ink">
                  {formatMoney(remainingForFreeShipping, currency)}
                </span>{" "}
                more for free Express Worldwide Shipping.
              </>
            )}
          </p>
          <div className="w-full h-1 bg-line rounded-full overflow-hidden">
            <div
              className="h-full bg-ink transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items + Smart Upsells */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center mb-4">
                <ShoppingBag className="w-5 h-5 text-muted" />
              </div>
              <p className="editorial-heading text-xl text-ink mb-2">Your bag is empty</p>
              <p className="text-sm text-muted max-w-[240px] mb-6">
                Explore BPA-free enrichment puzzles, organic fleece snuffle mats, and wooden cat tracks.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-[0.14em] hover:bg-ink/90 transition"
              >
                Explore Collection
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantName}`}
                  className="flex gap-4 pb-5 border-b border-line/70"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="w-20 h-24 bg-surface shrink-0 overflow-hidden border border-line/60"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="text-sm font-medium text-ink hover:underline truncate"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variantName)}
                          className="text-muted hover:text-accent transition p-0.5"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-muted mt-0.5">{item.variantName}</p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-line bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variantName, item.quantity - 1)
                          }
                          className="px-2 py-1 text-muted hover:text-ink transition"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-medium text-ink">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variantName, item.quantity + 1)
                          }
                          className="px-2 py-1 text-muted hover:text-ink transition"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-ink">
                        {formatMoney(item.priceCents * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* DTC Cart Cross-Sell */}
              {recommended.length > 0 && (
                <div className="pt-2 space-y-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                    Frequently Paired With
                  </p>
                  <div className="space-y-2.5">
                    {recommended.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center gap-3 p-2.5 bg-surface/60 border border-line/80"
                      >
                        <img
                          src={rec.imageUrl}
                          alt={rec.name}
                          className="w-12 h-14 object-cover border border-line bg-surface shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${rec.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="text-xs font-medium text-ink hover:underline block truncate"
                          >
                            {rec.name}
                          </Link>
                          <p className="text-xs text-muted">
                            {formatMoney(rec.priceCents, currency)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            addItem({
                              productId: rec.id,
                              slug: rec.slug,
                              name: rec.name,
                              variantName: rec.variants[0]?.name || "Standard",
                              priceCents: rec.priceCents,
                              imageUrl: rec.imageUrl,
                            })
                          }
                          className="px-2.5 py-1.5 bg-white border border-line text-[10px] uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-canvas hover:border-ink transition shrink-0"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-line bg-surface/50 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium text-ink">{formatMoney(subtotalCents, currency)}</span>
              </div>
              <p className="text-[11px] text-muted">
                Try <span className="font-medium text-ink">WELCOME10</span> or{" "}
                <span className="font-medium text-ink">PLAY15</span> ($15 off $75+) at checkout.
              </p>
            </div>

            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="w-full py-3.5 px-6 bg-ink text-canvas text-xs uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-2 hover:bg-ink/90 transition"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
