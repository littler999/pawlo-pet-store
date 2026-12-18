"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/format";

const STORAGE_KEY = "kova_recent_v1";

export function trackRecentlyViewed(productId: string) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const prev: string[] = raw ? JSON.parse(raw) : [];
    const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 6);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function RecentlyViewed({
  excludeId,
  allProducts,
}: {
  excludeId?: string;
  allProducts: Product[];
}) {
  const { currency } = useStore();
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    if (excludeId) {
      trackRecentlyViewed(excludeId);
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setRecentIds(parsed);
      }
    } catch {
      // ignore
    }
  }, [excludeId]);

  const items = recentIds
    .filter((id) => id !== excludeId)
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="pt-12 border-t border-line">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-2">Your Trail</p>
      <h2 className="editorial-heading text-2xl sm:text-3xl text-ink mb-6">Recently Viewed</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {items.map((p) => (
          <Link key={p.id} href={`/products/${p.slug}`} className="group block">
            <div className="aspect-[4/5] bg-surface border border-line/60 overflow-hidden mb-2.5">
              <img
                src={p.imageUrl}
                alt={p.name}
                className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-500"
              />
            </div>
            <p className="text-xs font-medium text-ink group-hover:text-accent truncate">
              {p.name}
            </p>
            <p className="text-xs text-muted mt-0.5">{formatMoney(p.priceCents, currency)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
