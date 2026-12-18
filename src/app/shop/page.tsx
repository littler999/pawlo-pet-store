import { listProducts } from "@/lib/db";
import { CollectionExplorer } from "@/components/CollectionExplorer";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const params = await searchParams;
  const products = await listProducts();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <div className="max-w-2xl mb-12 space-y-3">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">PAWLO Catalog</p>
        <h1 className="editorial-heading text-4xl sm:text-5xl text-ink">
          {params.category ? params.category : "All Pet Enrichment Toys"}
        </h1>
        <p className="text-sm text-muted leading-relaxed">
          Non-toxic slow-feeders, organic fleece snuffle mats, dental cotton ropes, and solid beechwood cat toys shipped worldwide.
        </p>
      </div>

      <CollectionExplorer
        products={products}
        initialCategory={params.category || "All"}
        initialSearch={params.search || ""}
        showSearch
      />
    </div>
  );
}
