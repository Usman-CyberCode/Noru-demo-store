"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/format";
import { CheckIcon, PlusIcon } from "@/components/Icons";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = () => {
    addItem(product, {
      variant: product.variants[0],
      quantity: 1,
      openDrawer: true,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-surface">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {product.badge && (
          <span
            className={`pointer-events-none absolute top-3 left-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${
              product.badge === "Limited"
                ? "bg-foreground text-white"
                : "bg-white/90 text-foreground backdrop-blur-sm"
            }`}
          >
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={!product.inStock}
          className={`absolute right-3 bottom-3 inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-medium shadow-sm transition-all duration-200 ${
            justAdded
              ? "bg-accent text-white"
              : "bg-white/95 text-foreground backdrop-blur-sm hover:bg-foreground hover:text-white"
          } disabled:cursor-not-allowed disabled:opacity-50 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100`}
          aria-label={`Add ${product.name} to cart`}
        >
          {justAdded ? (
            <>
              <CheckIcon className="h-3.5 w-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <PlusIcon className="h-3.5 w-3.5" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
              {product.category}
            </p>
            <h3 className="mt-0.5 text-[15px] font-medium leading-snug text-foreground">
              <Link
                href={`/products/${product.slug}`}
                className="transition-colors hover:text-muted"
              >
                {product.name}
              </Link>
            </h3>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[15px] font-medium tabular-nums text-foreground">
              {formatCurrency(product.price)}
            </p>
            {product.compareAtPrice && (
              <p className="text-xs tabular-nums text-muted line-through">
                {formatCurrency(product.compareAtPrice)}
              </p>
            )}
          </div>
        </div>

        <p className="mt-1 line-clamp-1 text-[13px] text-muted">
          {product.subtitle}
        </p>

        <div className="mt-3 flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5" aria-label="Available finishes">
            {product.variants.map((variant) => (
              <span
                key={variant.id}
                title={variant.name}
                className="h-3 w-3 rounded-full border border-black/15"
                style={{ backgroundColor: variant.colorHex }}
              />
            ))}
            <span className="ml-1 text-[11px] text-muted">
              {product.variants.length}{" "}
              {product.variants.length === 1 ? "finish" : "finishes"}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
