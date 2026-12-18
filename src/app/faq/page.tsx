"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    category: "Safety",
    q: "Are PAWLO silicone and plush toys safe for puppies and heavy lickers?",
    a: "Yes. Our Pebble Treat Ball and Calm Lick Mat are molded from 100% FDA-compliant, BPA- and phthalate-free food-grade silicone. Our Burrow Plush Set uses 100% embroidered facial features with zero plastic button eyes. As with any pet toy, always supervise aggressive chewers.",
  },
  {
    category: "Care & Wash",
    q: "How do I clean the snuffle mat, silicone lick mat, and treat ball?",
    a: "Both silicone pieces (Pebble Treat Ball & Calm Lick Mat) are top-rack dishwasher safe. The Meadow Snuffle Mat and Tether Cotton Rope can be machine washed cold on a gentle cycle (place rope in a laundry bag) and air dried.",
  },
  {
    category: "Shipping",
    q: "How long does shipping take and when is it free?",
    a: "Orders ship within 1–2 business days via tracked air lines. Standard Tracked Worldwide delivery takes 6–10 business days and is FREE on all orders over $55 (otherwise $8 flat rate). Priority Express Air (3–5 business days) is available for $19.",
  },
  {
    category: "Shipping",
    q: "Will I have to pay customs duties upon delivery?",
    a: "We ship Delivered Duty Paid (DDP) to the US, UK, Canada, EU, and Australia so you won't face surprise courier customs fees at your doorstep.",
  },
  {
    category: "Returns",
    q: "How does the 30-Day Happy Pet Guarantee work?",
    a: "Unused items in original packaging can be returned within 30 days for a full refund. If anything arrives damaged or defective, email hello@pawlo.pet with a quick photo and we will rush out a free replacement immediately.",
  },
  {
    category: "Orders",
    q: "Which promo codes can I use on my order?",
    a: "First-time shoppers can use WELCOME10 for 10% off any order, or PLAY15 for $15 off curated Play Kits and orders over $75.",
  },
];

const CATEGORIES = ["All", "Safety", "Care & Wash", "Shipping", "Returns", "Orders"];

export default function FaqPage() {
  const [selectedCat, setSelectedCat] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visible =
    selectedCat === "All" ? FAQS : FAQS.filter((f) => f.category === selectedCat);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-3">
        <p className="text-[11px] uppercase tracking-[0.2em] text-accent">Pet Parent Care</p>
        <h1 className="editorial-heading text-4xl sm:text-5xl text-ink">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-muted max-w-xl">
          Answers on pet-safe materials, washing instructions, worldwide shipping, and our 30-Day Happy Pet Guarantee.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setSelectedCat(cat);
              setOpenIndex(0);
            }}
            className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition ${
              selectedCat === cat
                ? "bg-ink text-canvas border-ink"
                : "border-line text-muted hover:text-ink hover:border-ink/50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="divide-y divide-line border-y border-line">
        {visible.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="py-5">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-[0.16em] text-accent block mb-1">
                    {item.category}
                  </span>
                  <span className="text-base font-medium text-ink">{item.q}</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-muted shrink-0 transition-transform ${
                    isOpen ? "rotate-180 text-ink" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <p className="pt-3 pr-8 text-sm text-muted leading-relaxed">{item.a}</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-8 bg-surface/70 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="editorial-heading text-2xl text-ink">Waiting on a PAWLO parcel?</h2>
          <p className="text-xs text-muted mt-1">
            Check live tracked delivery status using your order number.
          </p>
        </div>
        <Link
          href="/track"
          className="px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-[0.16em] shrink-0 text-center"
        >
          Track Order
        </Link>
      </div>
    </div>
  );
}
