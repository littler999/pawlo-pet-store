import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Materials & Safety — PAWLO",
  description:
    "How PAWLO crafts non-toxic, BPA-free, vet-inspired pet enrichment toys built for calm modern homes.",
};

const MATERIALS = [
  {
    name: "Food-Grade Platinum Silicone",
    origin: "FDA-Compliant · BPA & Phthalate Free",
    detail:
      "The exact same safe, odorless silicone used in baby dishware. Soft on puppy teeth, whisper-quiet on apartment hardwood floors, and top-rack dishwasher safe.",
  },
  {
    name: "OEKO-TEX Certified Polar Fleece",
    origin: "Dye-Safe · Machine Washable",
    detail:
      "Plush, fray-resistant fleece petals layered over a non-slip natural rubber backing so snuffle mats stay gentle on sensitive noses and clean effortlessly in cold wash.",
  },
  {
    name: "Unbleached Organic Cotton",
    origin: "Zero Chlorine · Natural Plant Dyes",
    detail:
      "Tightly braided natural cotton strands act as gentle dental floss during tug-of-war without exposing your dog to synthetic polyester fibers or harsh bleaches.",
  },
  {
    name: "FSC European Beechwood",
    origin: "Sustainably Harvested · Smooth Sanded",
    detail:
      "Weighted, splinter-free hardwood milled for our cat tracks—giving indoor cats stable, stimulating play without flimsy neon plastic clutter.",
  },
];

export default function StoryPage() {
  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-12">
        <div className="max-w-3xl space-y-5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-medium">
            Our Mission &amp; Safety Promise
          </p>
          <h1 className="editorial-heading text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.08]">
            Enrichment toys made with baby-safe standards.
          </h1>
          <p className="text-base text-muted leading-relaxed">
            Most pet toys are either loud neon plastic or filled with questionable dyes and loose plastic eyes. PAWLO was created for modern pet parents who believe mental stimulation is essential to a calm, happy pet—and that every toy in your living room should be safe, washable, and timeless.
          </p>
        </div>

        <div className="aspect-[16/9] overflow-hidden border border-line bg-surface">
          <img
            src="/images/pawlo-hero.jpg"
            alt="Puppy enjoying PAWLO silicone treat ball and snuffle mat"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="border-y border-line bg-surface/60 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-xl space-y-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Material Standards</p>
            <h2 className="editorial-heading text-3xl sm:text-4xl text-ink">
              Four pet-safe materials, zero toxic shortcuts
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MATERIALS.map((mat, idx) => (
              <div key={mat.name} className="bg-canvas border border-line p-8 space-y-3">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-muted">
                  <span>0{idx + 1}</span>
                  <span>{mat.origin}</span>
                </div>
                <h3 className="editorial-heading text-2xl text-ink">{mat.name}</h3>
                <p className="text-sm text-muted leading-relaxed">{mat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 aspect-[4/3] overflow-hidden border border-line bg-surface">
          <img
            src="/images/pawlo-cat-track.jpg"
            alt="PAWLO Orbit Solid Wood Cat Track"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-6 space-y-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent">
            30-Day Happy Pet Guarantee
          </p>
          <h2 className="editorial-heading text-3xl text-ink leading-tight">
            Thoughtfully packaged, shipped carbon-neutral to 40+ countries.
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Every PAWLO order arrives in recyclable kraft mailers with zero excess plastic. Backed by our 30-Day Happy Pet Guarantee and dedicated pet-parent care at hello@pawlo.pet.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-[0.16em]"
            >
              Shop All Toys
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/faq"
              className="inline-flex items-center px-6 py-3.5 border border-line text-ink text-xs uppercase tracking-[0.14em] hover:border-ink transition"
            >
              Safety &amp; Wash FAQ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
