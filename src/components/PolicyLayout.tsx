import React from "react";
import Link from "next/link";

const POLICY_LINKS = [
  { href: "/policies/privacy", label: "Privacy Policy" },
  { href: "/policies/terms", label: "Terms of Service" },
  { href: "/policies/refund", label: "Refund & Return Policy" },
  { href: "/policies/shipping", label: "Shipping Policy" },
];

export function PolicyLayout({
  title,
  updatedAt,
  activeHref,
  children,
}: {
  title: string;
  updatedAt: string;
  activeHref: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
      <div className="flex flex-wrap gap-2 pb-6 border-b border-line">
        {POLICY_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.12em] border transition ${
              activeHref === item.href
                ? "bg-ink text-canvas border-ink"
                : "border-line text-muted hover:text-ink hover:border-ink/50"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        <p className="text-[11px] uppercase tracking-[0.2em] text-accent">PAWLO Legal &amp; Care</p>
        <h1 className="editorial-heading text-4xl sm:text-5xl text-ink">{title}</h1>
        <p className="text-xs text-muted">Last updated: {updatedAt}</p>
      </div>

      <div className="space-y-8 text-sm text-ink/80 leading-relaxed">{children}</div>
    </div>
  );
}
