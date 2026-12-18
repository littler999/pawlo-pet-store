"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, CreditCard, Lock, ShieldCheck, Tag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatMoney } from "@/lib/format";

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Germany",
  "France",
  "Netherlands",
  "Sweden",
  "Japan",
  "Singapore",
  "Australia",
];

export default function CheckoutPage() {
  const { items, subtotalCents, currency, clearCart, settings } = useStore();
  const router = useRouter();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United States");
  const [shippingMethod, setShippingMethod] = useState<"standard" | "priority">("standard");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discountCents, setDiscountCents] = useState(0);
  const [promoFreeShip, setPromoFreeShip] = useState(false);
  const [promoMsg, setPromoMsg] = useState("");
  const [validatingPromo, setValidatingPromo] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const shippingCents =
    shippingMethod === "priority"
      ? 1900
      : promoFreeShip || subtotalCents >= settings.freeShippingThresholdCents
      ? 0
      : settings.standardShippingCents;
  const totalCents = Math.max(0, subtotalCents - discountCents + shippingCents);

  const handleApplyPromo = async () => {
    const code = promoInput.trim();
    if (!code) return;
    setValidatingPromo(true);
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotalCents }),
      });
      const data = await res.json();
      if (data.valid) {
        setAppliedPromo(data.promo.code);
        setDiscountCents(data.discountCents || 0);
        setPromoFreeShip(Boolean(data.freeShipping));
        setPromoMsg(data.message);
      } else {
        setAppliedPromo(null);
        setDiscountCents(0);
        setPromoFreeShip(false);
        setPromoMsg(data.message || "Invalid promo code.");
      }
    } catch {
      setPromoMsg("Unable to validate code right now.");
    } finally {
      setValidatingPromo(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          currency,
          shippingMethod,
          promoCode: appliedPromo,
          shippingAddress: {
            line1,
            line2,
            city,
            state,
            postalCode,
            country,
          },
          items: items.map((i) => ({
            productId: i.productId,
            variantName: i.variantName,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to process your order.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/orders/${data.order.orderNumber}`);
    } catch {
      setError("Network error while placing order. Please try again.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="editorial-heading text-3xl text-ink">Your bag is currently empty</h1>
        <p className="text-sm text-muted">
          Add studio objects to your bag before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-[0.16em]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted hover:text-ink mb-8 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Continue Shopping
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Checkout Form */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-10">
          <div>
            <h1 className="editorial-heading text-3xl sm:text-4xl text-ink mb-2">
              Express Checkout
            </h1>
            <p className="text-xs text-muted">
              Worldwide tracked DHL Express shipping · Duties &amp; taxes handled transparently.
            </p>
          </div>

          {error && (
            <div className="p-4 border border-red-300 bg-red-50 text-red-800 text-sm">
              {error}
            </div>
          )}

          {/* Contact */}
          <div className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.16em] font-medium text-ink pb-2 border-b border-line">
              1. Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-muted mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Elena Vance"
                  className="w-full px-3.5 py-2.5 bg-white border border-line text-sm text-ink focus:outline-none focus:border-ink"
                />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1.5">Email Address *</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="elena@example.com"
                  className="w-full px-3.5 py-2.5 bg-white border border-line text-sm text-ink focus:outline-none focus:border-ink"
                />
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.16em] font-medium text-ink pb-2 border-b border-line">
              2. Shipping Destination
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-muted mb-1.5">Country / Region *</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-line text-sm text-ink focus:outline-none focus:border-ink"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted mb-1.5">Street Address *</label>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="240 Mercer Street"
                  className="w-full px-3.5 py-2.5 bg-white border border-line text-sm text-ink focus:outline-none focus:border-ink"
                />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1.5">
                  Apartment, suite, etc. (optional)
                </label>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Unit 4B"
                  className="w-full px-3.5 py-2.5 bg-white border border-line text-sm text-ink focus:outline-none focus:border-ink"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-muted mb-1.5">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="w-full px-3.5 py-2.5 bg-white border border-line text-sm text-ink focus:outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1.5">State / Province</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="NY"
                    className="w-full px-3.5 py-2.5 bg-white border border-line text-sm text-ink focus:outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1.5">Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10012"
                    className="w-full px-3.5 py-2.5 bg-white border border-line text-sm text-ink focus:outline-none focus:border-ink"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Speed Selector */}
          <div className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.16em] font-medium text-ink pb-2 border-b border-line">
              3. Delivery Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShippingMethod("standard")}
                className={`p-4 text-left border transition ${
                  shippingMethod === "standard"
                    ? "border-ink bg-white"
                    : "border-line bg-transparent hover:border-ink/40"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-medium text-ink">
                  <span>Tracked Express Worldwide</span>
                  <span>
                    {promoFreeShip || subtotalCents >= settings.freeShippingThresholdCents
                      ? "Free"
                      : formatMoney(settings.standardShippingCents, currency)}
                  </span>
                </div>
                <p className="text-[11px] text-muted mt-1">DHL Express · 3–5 business days</p>
              </button>

              <button
                type="button"
                onClick={() => setShippingMethod("priority")}
                className={`p-4 text-left border transition ${
                  shippingMethod === "priority"
                    ? "border-ink bg-white"
                    : "border-line bg-transparent hover:border-ink/40"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-medium text-ink">
                  <span>Priority Express Air</span>
                  <span>{formatMoney(1900, currency)}</span>
                </div>
                <p className="text-[11px] text-muted mt-1">DHL / FedEx · 3–5 business days</p>
              </button>
            </div>
          </div>

          {/* Payment Sandbox Block */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <h2 className="text-xs uppercase tracking-[0.16em] font-medium text-ink">
                4. Payment Method
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-forest">
                <Lock className="w-3 h-3" /> Encrypted Sandbox Mode
              </span>
            </div>

            <div className="p-5 bg-surface/80 border border-line space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-ink" />
                  <span className="text-sm font-medium text-ink">
                    Demo Card Checkout (No real charge)
                  </span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-forest" />
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Simulates instant authorization, persists the order in SQLite, validates promo codes against live DB rules, and deducts inventory atomically.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 px-8 bg-ink text-canvas text-xs uppercase tracking-[0.18em] font-medium hover:bg-ink/90 transition disabled:opacity-50"
          >
            {submitting
              ? "Authorizing Order..."
              : `Complete Order · ${formatMoney(totalCents, currency)}`}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-surface/60 border border-line p-6 sm:p-8 space-y-6">
          <h2 className="text-xs uppercase tracking-[0.16em] font-medium text-ink pb-3 border-b border-line">
            Order Summary ({items.reduce((a, b) => a + b.quantity, 0)})
          </h2>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={`${item.productId}-${item.variantName}`} className="flex gap-3.5">
                <div className="relative w-16 h-20 bg-surface border border-line shrink-0">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-ink text-canvas text-[10px] flex items-center justify-center">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                  <p className="text-xs text-muted">{item.variantName}</p>
                </div>
                <p className="text-sm font-medium text-ink shrink-0">
                  {formatMoney(item.priceCents * item.quantity, currency)}
                </p>
              </div>
            ))}
          </div>

          {/* Live DB Promo Code */}
          <div className="pt-4 border-t border-line space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="WELCOME10 / PLAY15"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-line text-xs text-ink uppercase focus:outline-none focus:border-ink"
                />
              </div>
              <button
                type="button"
                disabled={validatingPromo}
                onClick={handleApplyPromo}
                className="px-4 py-2 border border-ink text-ink text-xs uppercase tracking-[0.12em] hover:bg-ink hover:text-canvas transition disabled:opacity-50"
              >
                {validatingPromo ? "..." : "Apply"}
              </button>
            </div>
            {promoMsg && (
              <p className={`text-xs ${appliedPromo ? "text-forest" : "text-accent"}`}>
                {promoMsg}
              </p>
            )}
          </div>

          {/* Totals */}
          <div className="pt-4 border-t border-line space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="text-ink">{formatMoney(subtotalCents, currency)}</span>
            </div>
            {discountCents > 0 && (
              <div className="flex justify-between text-forest">
                <span>Discount ({appliedPromo})</span>
                <span>−{formatMoney(discountCents, currency)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted">Express Worldwide Shipping</span>
              <span className="text-ink">
                {shippingCents === 0 ? "Free" : formatMoney(shippingCents, currency)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-line text-base font-medium">
              <span className="text-ink">Total ({currency})</span>
              <span className="text-ink">{formatMoney(totalCents, currency)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-muted pt-1">
            <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
            <span>30-day Happy Pet Guarantee &amp; tracked worldwide delivery included.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
