import Link from "next/link";
import { ArrowRight, Globe, HeartHandshake, RotateCcw, ShieldCheck, Star } from "lucide-react";
import { listProducts, listReviews } from "@/lib/db";
import { CollectionExplorer } from "@/components/CollectionExplorer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, allReviews] = await Promise.all([listProducts(), listReviews()]);
  const topReviews = allReviews.slice(0, 3);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-line bg-[#EFEAE0]">
        <div className="relative min-h-[560px] lg:min-h-[640px] max-w-7xl mx-auto flex items-center">
          <img
            src="/images/pawlo-hero.jpg"
            alt="Calm puppy playing with PAWLO sage silicone treat ball and snuffle mat in sunlit living room"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F9F8F5]/95 via-[#F9F8F5]/78 to-transparent lg:via-[#F9F8F5]/55" />

          <div className="relative z-10 px-6 sm:px-10 lg:px-12 py-20 max-w-xl space-y-6">
            <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-medium">
              Vet-Inspired Enrichment · Collection 01
            </p>
            <h1 className="editorial-heading text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.06]">
              Mindful play for modern pets.
            </h1>
            <p className="text-sm sm:text-base text-ink/75 leading-relaxed max-w-md">
              Food-grade BPA-free silicone puzzles, machine-washable snuffle mats, and solid wood cat tracks designed to calm boredom and blend effortlessly into your home.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-[0.16em] font-medium hover:bg-ink/90 transition"
              >
                Shop All Toys
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/sets"
                className="inline-flex items-center px-6 py-3.5 bg-canvas/85 backdrop-blur-sm border border-ink/20 text-ink text-xs uppercase tracking-[0.16em] hover:border-ink transition"
              >
                Play Kits · Save $15
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Pet Safety Strip */}
      <section className="border-b border-line bg-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
            <div>
              <p className="text-xs font-medium text-ink">100% Pet-Safe Materials</p>
              <p className="text-[11px] text-muted">Food-grade silicone &amp; organic cotton</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-accent shrink-0" />
            <div>
              <p className="text-xs font-medium text-ink">Free Tracked Shipping $55+</p>
              <p className="text-[11px] text-muted">US, UK, EU, CA &amp; AU DDP delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="w-4 h-4 text-accent shrink-0" />
            <div>
              <p className="text-xs font-medium text-ink">30-Day Happy Pet Guarantee</p>
              <p className="text-[11px] text-muted">Easy returns &amp; fast replacements</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <HeartHandshake className="w-4 h-4 text-accent shrink-0" />
            <div>
              <p className="text-xs font-medium text-ink">15 Min Sniff = 1 Hr Walk</p>
              <p className="text-[11px] text-muted">Mental stimulation for apartment pets</p>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Collection Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-2">
              Enrichment Collection
            </p>
            <h2 className="editorial-heading text-3xl sm:text-4xl text-ink">
              Calm minds, happy paws
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-ink hover:text-accent transition"
          >
            View All ({products.length})
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <CollectionExplorer products={products} />
      </section>

      {/* Editorial Safety & Design Split Section */}
      <section className="border-y border-line bg-surface/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="aspect-[4/5] overflow-hidden border border-line/80">
              <img
                src="/images/pawlo-burrow-plush.jpg"
                alt="PAWLO Burrow hide-and-seek plush toy set"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-4">
              <div className="aspect-[4/3] overflow-hidden border border-line/80">
                <img
                  src="/images/pawlo-lick-mat.jpg"
                  alt="PAWLO food-grade silicone lick mat"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-canvas border border-line p-6 flex flex-col justify-between">
                <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
                  Why Enrichment Matters
                </p>
                <div className="space-y-2 mt-2">
                  <p className="editorial-heading text-xl text-ink leading-snug">
                    Zero BPA, zero neon plastic, dishwasher &amp; washer friendly
                  </p>
                  <Link
                    href="/story"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-ink hover:text-accent transition"
                  >
                    Our Safety Standards
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 lg:pl-4 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.22em] text-accent">
              Designed for Apartment Living
            </p>
            <h2 className="editorial-heading text-3xl sm:text-4xl text-ink leading-tight">
              Toys your pet obsesses over—and you never need to hide.
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Canine behaviorists agree that 15 minutes of focused foraging or slow-feeding burns as much mental energy as a full hour of brisk walking. Every PAWLO object is crafted from human-grade silicone, OEKO-TEX fleece, unbleached cotton, and FSC beechwood.
            </p>

            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-line">
              <div>
                <p className="editorial-heading text-2xl sm:text-3xl text-ink">0%</p>
                <p className="text-xs text-muted mt-1">BPA, PVC or phthalates</p>
              </div>
              <div>
                <p className="editorial-heading text-2xl sm:text-3xl text-ink">15m</p>
                <p className="text-xs text-muted mt-1">Daily foraging calms anxiety</p>
              </div>
              <div>
                <p className="editorial-heading text-2xl sm:text-3xl text-ink">4.9★</p>
                <p className="text-xs text-muted mt-1">Rated by pet parents</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Pet Parent Reviews Strip */}
      {topReviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-2">
                Happy Pet Parents
              </p>
              <h2 className="editorial-heading text-3xl text-ink">
                Tested by real pups &amp; curious cats
              </h2>
            </div>
            <p className="text-xs text-muted">4.9 / 5.0 average verified rating</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topReviews.map((rev) => (
              <blockquote
                key={rev.id}
                className="bg-white border border-line p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= rev.rating ? "fill-accent text-accent" : "text-line"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm font-medium text-ink">&ldquo;{rev.title}&rdquo;</p>
                  <p className="text-xs text-muted leading-relaxed">{rev.body}</p>
                </div>
                <footer className="pt-3 border-t border-line/70 flex items-center justify-between text-[11px] text-muted">
                  <span className="text-ink font-medium">{rev.authorName}</span>
                  <span>{rev.authorLocation}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
