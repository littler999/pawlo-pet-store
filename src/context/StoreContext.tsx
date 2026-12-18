"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CartItem, CurrencyCode, StoreSettings } from "@/lib/types";

interface StoreContextValue {
  items: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, variantName: string, quantity: number) => void;
  removeItem: (productId: string, variantName: string) => void;
  clearCart: () => void;
  subtotalCents: number;
  totalQuantity: number;
  wishlist: string[];
  toggleWishlist: (productId: string, productName?: string) => void;
  isWishlisted: (productId: string) => boolean;
  toast: string | null;
  showToast: (message: string) => void;
  settings: StoreSettings;
  refreshSettings: () => Promise<void>;
}

const DEFAULT_SETTINGS: StoreSettings = {
  brandName: "PAWLO",
  announcementText:
    "Free Tracked Shipping Over $55 · Save $15 on Play Kits With Code PLAY15",
  freeShippingThresholdCents: 5500,
  standardShippingCents: 800,
  supportEmail: "hello@pawlo.pet",
};

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "pawlo_cart_v1";
const CURRENCY_STORAGE_KEY = "pawlo_currency_v1";
const WISHLIST_STORAGE_KEY = "pawlo_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [toast, setToast] = useState<string | null>(null);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
      }
    } catch {
      // keep defaults
    }
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist);
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      if (savedCurrency && ["USD", "EUR", "GBP"].includes(savedCurrency)) {
        setCurrencyState(savedCurrency);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, c);
    } catch {
      // ignore
    }
  };

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === item.productId && i.variantName === item.variantName
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { ...item, quantity }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (productId: string, variantName: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, variantName);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variantName === variantName ? { ...i, quantity } : i
      )
    );
  };

  const removeItem = (productId: string, variantName: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantName === variantName))
    );
  };

  const clearCart = () => setItems([]);

  const toggleWishlist = (productId: string, productName?: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(
        exists
          ? `Removed ${productName || "object"} from saved items`
          : `Saved ${productName || "object"} to your wishlist`
      );
      return next;
    });
  };

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const subtotalCents = useMemo(
    () => items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0),
    [items]
  );

  const totalQuantity = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  return (
    <StoreContext.Provider
      value={{
        items,
        cartOpen,
        setCartOpen,
        currency,
        setCurrency,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        subtotalCents,
        totalQuantity,
        wishlist,
        toggleWishlist,
        isWishlisted,
        toast,
        showToast,
        settings,
        refreshSettings,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 z-50 px-5 py-3 bg-ink text-canvas text-xs tracking-[0.06em] shadow-xl border border-white/15 animate-fade-in transition-all ${
            cartOpen ? "left-5" : "right-5"
          }`}
        >
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
