import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllProducts, isValidCategory } from "@/data/products";
import type { ProductCategory } from "@/types/product";
import { ProductCatalog } from "@/components/ProductCatalog";

export const metadata: Metadata = {
  title: "Shop All Objects",
  description:
    "Browse the complete Noru collection across audio, workspace instruments, and stoneware home goods.",
};

interface ProductsPageProps {
  searchParams: Promise<{ category?: string }>;
}

async function CatalogContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ category?: string }>;
}) {
  const resolved = await searchParamsPromise;
  const rawCategory = resolved.category ?? "";
  const initialCategory: ProductCategory | "All" = isValidCategory(rawCategory)
    ? rawCategory
    : "All";
  const products = getAllProducts();

  return (
    <ProductCatalog
      key={initialCategory}
      products={products}
      initialCategory={initialCategory}
      showSearch={true}
    />
  );
}

function CatalogFallback() {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div key={idx} className="space-y-3">
          <div className="aspect-[3/4] w-full animate-pulse rounded-xl bg-surface" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-surface" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-surface" />
        </div>
      ))}
    </div>
  );
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
          Catalog
        </p>
        <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
          All Objects
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Filter by category, search by name, or sort by price and rating. Every
          piece carries our 30-day home trial.
        </p>
      </div>

      <Suspense fallback={<CatalogFallback />}>
        <CatalogContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
