"use client";

import { useMemo, useState } from "react";
import type { Product, ProductCategory } from "@/types/product";
import { PRODUCT_CATEGORIES } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { CloseIcon, SearchIcon } from "@/components/Icons";

type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

interface ProductCatalogProps {
  products: Product[];
  initialCategory?: ProductCategory | "All";
  showSearch?: boolean;
  heading?: string;
  subheading?: string;
}

export function ProductCatalog({
  products,
  initialCategory = "All",
  showSearch = true,
  heading,
  subheading,
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | "All">(
    initialCategory
  );
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matches = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.subtitle.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery)
      );
    });

    const sorted = [...matches];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case "featured":
      default:
        break;
    }

    return sorted;
  }, [products, selectedCategory, query, sortBy]);

  const categories: (ProductCategory | "All")[] = ["All", ...PRODUCT_CATEGORIES];

  return (
    <div>
      {(heading || subheading) && (
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {heading && (
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
                {heading}
              </h2>
            )}
            {subheading && (
              <p className="mt-1.5 text-sm text-muted">{subheading}</p>
            )}
          </div>
          <p className="text-xs font-medium tabular-nums text-muted">
            Showing {filteredProducts.length} of {products.length} objects
          </p>
        </div>
      )}

      <div className="mb-8 flex flex-col gap-4 border-y border-border py-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter products by category"
        >
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category)}
                className={`h-9 rounded-full px-4 text-xs font-medium transition-all ${
                  isSelected
                    ? "bg-foreground text-white"
                    : "bg-surface text-foreground/80 hover:bg-border/70 hover:text-foreground"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {showSearch && (
            <div className="relative flex-1 sm:w-56">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search objects..."
                aria-label="Search catalog"
                className="h-9 w-full rounded-full border border-border bg-white pr-8 pl-9 text-xs text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-muted hover:text-foreground"
                  aria-label="Clear search"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          <label className="flex items-center gap-2 text-xs text-muted">
            <span className="shrink-0">Sort</span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="h-9 rounded-full border border-border bg-white px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </label>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface-subtle px-6 py-16 text-center">
          <p className="text-base font-medium text-foreground">
            No matching objects found
          </p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search or switching to another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
            className="mt-5 inline-flex h-10 items-center rounded-full border border-foreground px-5 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={index < 4}
            />
          ))}
        </div>
      )}
    </div>
  );
}
