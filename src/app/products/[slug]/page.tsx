import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductByIdOrSlug, listProducts, listReviews } from "@/lib/db";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductCard } from "@/components/ProductCard";
import { RecentlyViewed } from "@/components/RecentlyViewed";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductByIdOrSlug(slug);
  if (!product) return { title: "Toy Not Found — PAWLO" };
  return {
    title: `${product.name} — PAWLO`,
    description: product.subtitle,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductByIdOrSlug(slug);
  if (!product) {
    notFound();
  }

  const [reviews, allProducts] = await Promise.all([listReviews(product.id), listProducts()]);
  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  // Structured Data (JSON-LD) for Google Shopping & Rich Search Results
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.gallery,
    brand: { "@type": "Brand", name: "PAWLO" },
    sku: product.variants[0]?.sku || product.id,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductDetailClient product={product} />

      <ProductReviews productId={product.id} initialReviews={reviews} />

      {related.length > 0 && (
        <section className="pt-12 border-t border-line">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-2">
            Complete the Space
          </p>
          <h2 className="editorial-heading text-3xl text-ink mb-8">Pair it with</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewed excludeId={product.id} allProducts={allProducts} />
    </div>
  );
}
