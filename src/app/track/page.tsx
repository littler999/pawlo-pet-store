"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, PackageSearch } from "lucide-react";

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ orderNumber: orderNumber.trim() });
      if (email.trim()) qs.set("email", email.trim());
      const res = await fetch(`/api/orders/lookup?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found.");
        setLoading(false);
        return;
      }
      router.push(`/orders/${data.order.orderNumber}`);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-20 space-y-8">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center mx-auto">
          <PackageSearch className="w-5 h-5 text-ink" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">International Dispatch</p>
        <h1 className="editorial-heading text-4xl text-ink">Track Your Order</h1>
        <p className="text-sm text-muted">
          Enter your PAWLO order number to check live fulfillment and tracked international shipping status.
        </p>
      </div>

      <form onSubmit={handleLookup} className="bg-white border border-line p-8 space-y-5">
        <div>
          <label className="block text-xs text-muted mb-1.5">Order Number *</label>
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. PW-2026-1001"
            className="w-full px-3.5 py-2.5 bg-canvas border border-line text-sm uppercase focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs text-muted mb-1.5">Email Address (optional)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="hannah.brooks@example.com"
            className="w-full px-3.5 py-2.5 bg-canvas border border-line text-sm focus:outline-none focus:border-ink"
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-ink text-canvas text-xs uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-2 hover:bg-ink/90 disabled:opacity-50"
        >
          {loading ? "Locating Parcel..." : "View Order Status"}
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="pt-3 border-t border-line flex items-center justify-between text-xs text-muted">
          <span>Try sample order:</span>
          <button
            type="button"
            onClick={() => {
              setOrderNumber("PW-2026-1001");
              setEmail("hannah.brooks@example.com");
            }}
            className="text-accent hover:underline font-mono"
          >
            PW-2026-1001
          </button>
        </div>
      </form>
    </div>
  );
}
