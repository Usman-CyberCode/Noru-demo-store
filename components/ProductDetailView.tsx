"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { emitCartEvent } from "@/lib/cart-events";
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from "@/lib/format";
import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  MinusIcon,
  PlusIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  StarIcon,
  TruckIcon,
} from "@/components/Icons";

interface ProductDetailViewProps {
  product: Product;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const { addItem, cartId, sessionId, items, subtotal, itemCount, isHydrated } =
    useCart();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0].id
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>("specs");

  const gallery =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [{ src: product.image, alt: product.imageAlt }];
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0];

  // Emit normalized product_viewed event once cart session is hydrated (no network call in Phase 1).
  useEffect(() => {
    if (!isHydrated || !cartId) return;
    emitCartEvent("product_viewed", {
      cartId,
      sessionId,
      items,
      subtotal,
      itemCount,
      metadata: {
        productId: product.id,
        variantId: selectedVariant.id,
        sku: selectedVariant.sku,
        unitPrice: product.price,
      },
    });
    // Only record initial view per product mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, product.id]);

  const handleAddToCart = () => {
    addItem(product, {
      variant: selectedVariant,
      quantity,
      openDrawer: true,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const toggleAccordion = (section: string) => {
    setOpenAccordion((prev) => (prev === section ? null : section));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-muted">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>Catalog</span>
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/products?category=${product.category}`}
          className="transition-colors hover:text-foreground"
        >
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Image gallery */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-surface sm:aspect-[4/5] lg:aspect-[3/4]">
            <Image
              src={gallery[activeImageIndex].src}
              alt={gallery[activeImageIndex].alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center transition-opacity duration-300"
            />
            {product.badge && (
              <span
                className={`absolute top-4 left-4 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                  product.badge === "Limited"
                    ? "bg-foreground text-white"
                    : "bg-white/90 text-foreground backdrop-blur-sm"
                }`}
              >
                {product.badge}
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="mt-4 flex gap-3">
              {gallery.map((media, index) => (
                <button
                  key={media.src}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  className={`relative h-20 w-16 overflow-hidden rounded-lg bg-surface transition-all ${
                    activeImageIndex === index
                      ? "ring-2 ring-foreground ring-offset-2"
                      : "opacity-65 hover:opacity-100"
                  }`}
                  aria-label={`View image ${index + 1} of ${product.name}`}
                >
                  <Image
                    src={media.src}
                    alt={media.alt}
                    fill
                    sizes="64px"
                    className="object-cover object-center"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product details & purchase panel */}
        <div className="flex flex-col lg:col-span-5 lg:pt-2">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              {product.category}
            </p>
            <div className="flex items-center gap-1 text-xs text-foreground">
              <StarIcon className="h-3.5 w-3.5 text-foreground" />
              <span className="font-semibold tabular-nums">{product.rating}</span>
              <span className="text-muted">({product.reviewCount})</span>
            </div>
          </div>

          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-1.5 text-sm text-muted">{product.subtitle}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <p className="text-2xl font-semibold tabular-nums text-foreground">
              {formatCurrency(product.price)}
            </p>
            {product.compareAtPrice && (
              <p className="text-base tabular-nums text-muted line-through">
                {formatCurrency(product.compareAtPrice)}
              </p>
            )}
            <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              In Stock
            </span>
          </div>

          <p className="mt-6 text-[15px] leading-relaxed text-foreground/80">
            {product.description}
          </p>

          {/* Finish / variant selector */}
          <div className="mt-8 border-t border-border pt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                Finish
              </span>
              <span className="text-xs text-muted">{selectedVariant.name}</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`inline-flex h-10 items-center gap-2.5 rounded-full border px-3.5 text-xs font-medium transition-all ${
                      isSelected
                        ? "border-foreground bg-surface text-foreground"
                        : "border-border bg-white text-muted hover:border-foreground/50 hover:text-foreground"
                    }`}
                    aria-pressed={isSelected}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: variant.colorHex }}
                    />
                    <span>{variant.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 font-mono text-[11px] text-muted">
              SKU: {selectedVariant.sku}
            </p>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="inline-flex h-12 items-center justify-between rounded-full border border-border px-2 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface"
                aria-label="Decrease quantity"
              >
                <MinusIcon className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium tabular-nums text-foreground">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.min(20, prev + 1))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface"
                aria-label="Increase quantity"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium text-white transition-all ${
                addedFeedback
                  ? "bg-accent"
                  : "bg-foreground hover:bg-accent"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {addedFeedback ? (
                <>
                  <CheckIcon className="h-4 w-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <span>
                  Add to Cart · {formatCurrency(product.price * quantity)}
                </span>
              )}
            </button>
          </div>

          {/* Trust cues */}
          <div className="mt-7 grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface-subtle p-4 text-xs text-muted sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <TruckIcon className="h-4 w-4 shrink-0 text-foreground" />
              <span>Free over ${FREE_SHIPPING_THRESHOLD}</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcwIcon className="h-4 w-4 shrink-0 text-foreground" />
              <span>30-day trial</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="h-4 w-4 shrink-0 text-foreground" />
              <span>2-year warranty</span>
            </div>
          </div>

          {/* Highlights */}
          <div className="mt-8">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
              Highlights
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-foreground/80">
              {product.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Collapsible specifications */}
          <div className="mt-8 divide-y divide-border border-y border-border">
            <div>
              <button
                type="button"
                onClick={() => toggleAccordion("specs")}
                className="flex w-full items-center justify-between py-4 text-left text-sm font-medium text-foreground"
                aria-expanded={openAccordion === "specs"}
              >
                <span>Specifications</span>
                <ChevronDownIcon
                  className={`h-4 w-4 text-muted transition-transform duration-200 ${
                    openAccordion === "specs" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "specs" && (
                <dl className="space-y-2.5 pb-4 text-sm">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-baseline justify-between gap-4"
                    >
                      <dt className="text-muted">{spec.label}</dt>
                      <dd className="text-right font-medium text-foreground">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => toggleAccordion("shipping")}
                className="flex w-full items-center justify-between py-4 text-left text-sm font-medium text-foreground"
                aria-expanded={openAccordion === "shipping"}
              >
                <span>Shipping &amp; Returns</span>
                <ChevronDownIcon
                  className={`h-4 w-4 text-muted transition-transform duration-200 ${
                    openAccordion === "shipping" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "shipping" && (
                <div className="space-y-2 pb-4 text-sm leading-relaxed text-muted">
                  <p>
                    Orders over {formatCurrency(FREE_SHIPPING_THRESHOLD)} qualify
                    for complimentary tracked express shipping worldwide.
                  </p>
                  <p>
                    Returns are accepted within 30 days of delivery in original
                    packaging. Note: Checkout runs in local simulation mode (no
                    real payments).
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
