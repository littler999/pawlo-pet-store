"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CurrencyCode } from "@/lib/types";

const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: "USD", label: "USD $" },
  { code: "EUR", label: "EUR €" },
  { code: "GBP", label: "GBP £" },
];

export function Navbar() {
  const { totalQuantity, setCartOpen, currency, setCurrency, wishlist, settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [query, setQuery] = useState("");
  const currencyRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setQuery("");
    router.push(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop");
  };

  const currentCurrencyLabel =
    CURRENCIES.find((c) => c.code === currency)?.label || "USD $";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-md">
      {/* Live Announcement Bar */}
      <div className="bg-ink text-canvas text-[11px] tracking-[0.14em] uppercase py-2 px-4 text-center">
        {settings.announcementText}
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 -ml-2 text-ink hover:text-muted transition shrink-0"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Left Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6 text-xs tracking-[0.12em] uppercase text-ink/80 whitespace-nowrap shrink-0">
          <Link href="/shop" className="hover:text-ink transition whitespace-nowrap">
            Shop
          </Link>
          <Link href="/sets" className="hover:text-ink transition whitespace-nowrap">
            Play Kits
          </Link>
          <Link href="/shop?category=Enrichment" className="hover:text-ink transition whitespace-nowrap">
            Enrichment
          </Link>
          <Link href="/shop?category=Cat%20Play" className="hover:text-ink transition whitespace-nowrap">
            Cat Play
          </Link>
          <Link href="/story" className="hover:text-ink transition whitespace-nowrap">
            Story
          </Link>
          <Link href="/track" className="hover:text-ink transition whitespace-nowrap">
            Track
          </Link>
        </nav>

        {/* Center Brand Wordmark */}
        <Link
          href="/"
          className="text-xl sm:text-2xl tracking-[0.32em] font-light uppercase text-ink hover:opacity-75 transition shrink-0"
        >
          {settings.brandName || "PAWLO"}
        </Link>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-4 whitespace-nowrap shrink-0">
          {/* Custom Non-Wrapping Currency Dropdown */}
          <div ref={currencyRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setCurrencyOpen((o) => !o)}
              aria-label="Select currency"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs tracking-[0.08em] uppercase text-muted hover:text-ink transition whitespace-nowrap"
            >
              <span>{currentCurrencyLabel}</span>
              <ChevronDown className="w-3 h-3 shrink-0" />
            </button>
            {currencyOpen && (
              <div className="absolute right-0 mt-2 w-28 bg-white border border-line shadow-lg py-1 z-50">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setCurrency(c.code);
                      setCurrencyOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs tracking-wider hover:bg-surface transition ${
                      currency === c.code ? "font-semibold text-ink bg-surface/60" : "text-muted"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-1.5 text-ink/80 hover:text-ink transition"
            aria-label="Search catalog"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            href="/wishlist"
            className="relative p-1.5 text-ink/80 hover:text-ink transition"
            aria-label="Saved wishlist"
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-accent text-canvas text-[9px] flex items-center justify-center font-medium">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center text-[11px] tracking-[0.12em] uppercase px-2.5 py-1 rounded-full border border-line text-muted hover:text-ink hover:border-ink/40 transition"
          >
            Admin
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 text-xs tracking-[0.1em] uppercase text-ink hover:opacity-75 transition py-1.5 pl-1"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-ink text-canvas text-[10px] font-medium">
              {totalQuantity}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-line bg-canvas px-4 py-3">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex items-center gap-3">
            <Search className="w-4 h-4 text-muted shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search treat balls, snuffle mats, lick mats, cat tracks..."
              className="w-full bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none"
            />
            <button
              type="submit"
              className="text-xs uppercase tracking-[0.12em] text-ink font-medium hover:text-accent transition"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1 text-muted hover:text-ink"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-line bg-canvas px-6 py-5 space-y-4">
          <div className="flex flex-col space-y-3 text-sm tracking-[0.1em] uppercase">
            <Link href="/shop" onClick={() => setMobileOpen(false)}>
              Shop All Toys
            </Link>
            <Link href="/sets" onClick={() => setMobileOpen(false)}>
              Play Kits (Save $15)
            </Link>
            <Link href="/shop?category=Enrichment" onClick={() => setMobileOpen(false)}>
              Enrichment
            </Link>
            <Link href="/shop?category=Chew%20%26%20Fetch" onClick={() => setMobileOpen(false)}>
              Chew &amp; Fetch
            </Link>
            <Link href="/shop?category=Cat%20Play" onClick={() => setMobileOpen(false)}>
              Cat Play
            </Link>
            <Link href="/story" onClick={() => setMobileOpen(false)}>
              Our Safety &amp; Story
            </Link>
            <Link href="/faq" onClick={() => setMobileOpen(false)}>
              Shipping &amp; FAQ
            </Link>
            <Link href="/track" onClick={() => setMobileOpen(false)}>
              Track Order
            </Link>
            <Link href="/wishlist" onClick={() => setMobileOpen(false)}>
              Saved Objects ({wishlist.length})
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="text-muted pt-2 border-t border-line"
            >
              Merchant Admin
            </Link>
          </div>
          <div className="pt-2 flex items-center gap-3">
            <span className="text-xs uppercase tracking-wider text-muted">Currency:</span>
            {(["USD", "EUR", "GBP"] as CurrencyCode[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`text-xs px-2.5 py-1 rounded border ${
                  currency === c ? "border-ink bg-ink text-canvas" : "border-line text-muted"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
