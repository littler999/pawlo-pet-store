import type { Metadata } from "next";
import { listProducts } from "@/lib/db";
import { StudioSetsClient } from "@/components/StudioSetsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Curated Pet Play Kits — PAWLO",
  description:
    "Curated enrichment and slow-feeding pet toy bundles designed to calm anxiety and save $15 with code PLAY15.",
};

export default async function StudioSetsPage() {
  const products = await listProducts();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-[11px] uppercase tracking-[0.2em] text-accent">Curated Bundles</p>
        <h1 className="editorial-heading text-4xl sm:text-5xl text-ink">Pet Play Kits</h1>
        <p className="text-sm text-muted leading-relaxed">
          Thoughtfully paired enrichment toys for mealtime, bath time, and rainy indoor afternoons—add a complete kit in one click and apply code <strong>PLAY15</strong> for $15 off plus free shipping.
        </p>
      </div>

      <StudioSetsClient products={products} />
    </div>
  );
}
