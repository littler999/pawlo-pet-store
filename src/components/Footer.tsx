"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe.");
      } else {
        setStatus("success");
        setMessage(data.message);
        setEmail("");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <footer className="bg-ink text-canvas/90 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5 space-y-5">
            <div className="text-2xl tracking-[0.32em] font-light uppercase text-canvas">PAWLO</div>
            <p className="text-sm text-canvas/65 max-w-sm leading-relaxed">
              Non-toxic, vet-inspired enrichment toys crafted for calm, stimulated dogs and cats in modern homes. Shipped plastic-free worldwide.
            </p>

            <div className="pt-2">
              <p className="text-[11px] uppercase tracking-[0.16em] text-canvas/70 mb-3">
                Join the Pack — 10% Off Your First Play Kit
              </p>
              <form onSubmit={handleSubscribe} className="flex max-w-md border-b border-white/30 pb-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 bg-transparent text-sm text-canvas placeholder:text-canvas/40 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-canvas hover:text-accent transition disabled:opacity-50"
                >
                  {status === "success" ? <Check className="w-4 h-4" /> : "Join"}
                  {status !== "success" && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </form>
              {message && (
                <p
                  className={`text-xs mt-2.5 ${
                    status === "error" ? "text-red-300" : "text-emerald-300"
                  }`}
                >
                  {message}
                </p>
              )}
            </div>
          </div>

          {/* Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div>
              <h4 className="text-[11px] uppercase tracking-[0.16em] text-canvas/50 mb-4">
                Shop
              </h4>
              <ul className="space-y-2.5 text-canvas/75">
                <li>
                  <Link href="/shop" className="hover:text-canvas transition">
                    All Pet Toys
                  </Link>
                </li>
                <li>
                  <Link href="/sets" className="hover:text-canvas transition">
                    Play Kits (Save $15)
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Enrichment" className="hover:text-canvas transition">
                    Enrichment Puzzles
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Chew%20%26%20Fetch" className="hover:text-canvas transition">
                    Chew &amp; Fetch
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Cat%20Play" className="hover:text-canvas transition">
                    Cat Play
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] uppercase tracking-[0.16em] text-canvas/50 mb-4">
                Pet Parent Care
              </h4>
              <ul className="space-y-2.5 text-canvas/75">
                <li>
                  <Link href="/track" className="hover:text-canvas transition">
                    Track Your Order
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-canvas transition">
                    Safety, Wash &amp; FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/story" className="hover:text-canvas transition">
                    Materials &amp; Safety
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-canvas transition">
                    Saved Favorites
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-canvas transition">
                    Merchant Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] uppercase tracking-[0.16em] text-canvas/50 mb-4">
                Policies &amp; Legal
              </h4>
              <ul className="space-y-2.5 text-canvas/75">
                <li>
                  <Link href="/policies/shipping" className="hover:text-canvas transition">
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/refund" className="hover:text-canvas transition">
                    Refund &amp; Return Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/privacy" className="hover:text-canvas transition">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/terms" className="hover:text-canvas transition">
                    Terms of Service
                  </Link>
                </li>
                <li className="text-canvas/50 pt-1">hello@pawlo.pet</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-canvas/45">
          <p>© {new Date().getFullYear()} PAWLO Pet Enrichment Co. All rights reserved.</p>
          <p>BPA-Free · OEKO-TEX Fleece · Worldwide Tracked DDP</p>
        </div>
      </div>
    </footer>
  );
}
