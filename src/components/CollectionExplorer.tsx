"use client";

import React, { useMemo, useState } from "react";
import { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

const CATEGORIES = ["All", "Enrichment", "Chew & Fetch", "Cat Play"];

export function CollectionExplorer({
  products,
  initialCategory = "All",
  initialSearch = "",
  showSearch = false,
}: {
  products: Product[];
  initialCategory?: string;
  initialSearch?: string;
  showSearch?: boolean;
}) {
  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCategory) ? initialCategory : "All"
  );
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");

  const filtered = useMemo(() => {
    let list = [...products];
    if (category !== "All") {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (sort === "price-asc") list.sort((a, b) => a.priceCents - b.priceCents);
    else if (sort === "price-desc") list.sort((a, b) => b.priceCents - a.priceCents);
    else if (sort === "rating") list.sort((a, b) => b.ratingAvg - a.ratingAvg || b.reviewCount - a.reviewCount);
    return list;
  }, [products, category, search, sort]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-line">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 text-xs uppercase tracking-[0.14em] transition border ${
                  active
                    ? "bg-ink text-canvas border-ink"
                    : "bg-transparent text-muted border-line hover:border-ink/50 hover:text-ink"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          {showSearch && (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter objects..."
              className="px-3.5 py-2 text-xs bg-white border border-line text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink w-48"
            />
          )}

          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.12em] text-muted">Sort:</span>
            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value as "featured" | "price-asc" | "price-desc" | "rating")
              }
              className="bg-white border border-line px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="rating">Top Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-line/70 bg-surface/40">
          <p className="editorial-heading text-2xl text-ink mb-2">No objects found</p>
          <p className="text-sm text-muted mb-5">
            Try clearing your search or exploring another collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setSearch("");
            }}
            className="px-5 py-2.5 bg-ink text-canvas text-xs uppercase tracking-[0.14em]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
