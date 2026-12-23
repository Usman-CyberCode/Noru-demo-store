"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { CheckoutRecord } from "@/types/checkout";
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from "@/lib/format";
import {
  clearPersistedCheckout,
  loadPersistedCheckout,
  savePersistedCheckout,
} from "@/lib/storage";
import { computeItemCount, computeShippingAmount } from "@/lib/checkout";
import { emitCheckoutEvent } from "@/lib/cart-events";
import { EventHistoryPanel } from "@/components/EventHistoryPanel";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  CheckIcon,
  CopyIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/Icons";

export function CartPageView() {
  const {
    items,
    itemCount,
    subtotal,
    cartId,
    sessionId,
    isHydrated,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [copiedField, setCopiedField] = useState<"cart" | "session" | null>(null);
  const [activeCheckout, setActiveCheckout] = useState<CheckoutRecord | null>(null);

  useEffect(() => {
    if (!isHydrated || !cartId) return;
    const existing = loadPersistedCheckout();
    startTransition(() => {
      if (
        existing &&
        existing.cartId === cartId &&
        (existing.status === "in_progress" || existing.status === "abandoned")
      ) {
        setActiveCheckout(existing);
      } else {
        setActiveCheckout(null);
      }
    });
  }, [isHydrated, cartId, items.length]);

  const handleMarkCheckoutAbandoned = () => {
    if (!activeCheckout || activeCheckout.status !== "in_progress") return;
    const now = new Date().toISOString();
    const shippingAmount = computeShippingAmount(subtotal);
    const total = Math.round((subtotal + shippingAmount) * 100) / 100;
    const abandoned: CheckoutRecord = {
      ...activeCheckout,
      items,
      subtotal,
      shippingAmount,
      total,
      status: "abandoned",
      abandonedAt: now,
      updatedAt: now,
      abandonedEventEmitted: true,
    };
    savePersistedCheckout(abandoned);
    setActiveCheckout(abandoned);
    emitCheckoutEvent("checkout_abandoned", {
      cartId: abandoned.cartId,
      sessionId: abandoned.sessionId,
      checkoutId: abandoned.checkoutId,
      customerEmail: abandoned.customer.email,
      subtotal: abandoned.subtotal,
      itemCount: computeItemCount(abandoned.items),
      metadata: {
        source: "cart_page_simulation",
        total: abandoned.total,
      },
    });
  };

  const handleClearCart = () => {
    clearPersistedCheckout();
    setActiveCheckout(null);
    clearCart();
  };

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercent = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const copyIdentifier = async (value: string, field: "cart" | "session") => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-surface" />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="h-64 animate-pulse rounded-2xl bg-surface lg:col-span-8" />
          <div className="h-64 animate-pulse rounded-2xl bg-surface lg:col-span-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            Shopping Bag
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
            Your Cart
            <span className="ml-3 text-lg font-normal tabular-nums text-muted">
              ({itemCount} {itemCount === 1 ? "item" : "items"})
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearCart}
              className="text-xs font-medium text-muted underline underline-offset-4 transition-colors hover:text-foreground"
            >
              Clear Cart
            </button>
          )}
        </div>
      </div>

      {items.length > 0 && activeCheckout && (
        <div
          role="status"
          className={`mt-6 flex flex-col gap-3 rounded-2xl border px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
            activeCheckout.status === "abandoned"
              ? "border-amber-200 bg-amber-50/70"
              : "border-border bg-surface-subtle"
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertCircleIcon
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                activeCheckout.status === "abandoned"
                  ? "text-amber-800"
                  : "text-foreground"
              }`}
            />
            <div>
              <p className="text-sm font-semibold text-foreground">
                {activeCheckout.status === "abandoned"
                  ? "Abandoned checkout linked to this cart"
                  : "Unfinished checkout in progress"}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Checkout ID:{" "}
                <span className="font-mono text-foreground">
                  {activeCheckout.checkoutId}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeCheckout.status === "in_progress" && (
              <button
                type="button"
                onClick={handleMarkCheckoutAbandoned}
                className="inline-flex h-9 items-center justify-center rounded-full border border-foreground/25 bg-white px-4 text-xs font-medium text-foreground transition-colors hover:border-foreground"
              >
                Mark Abandoned
              </button>
            )}
            <Link
              href="/checkout"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-white transition-colors hover:bg-accent"
            >
              <span>Resume Checkout</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-border bg-surface-subtle px-6 py-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-muted shadow-xs">
            <BagIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-foreground">
            Your shopping bag is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Add audio hardware, workspace instruments, or stoneware from our
            catalog. Your items and session IDs stay saved automatically in
            local storage.
          </p>
          <Link
            href="/products"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-sm font-medium text-white transition-colors hover:bg-accent"
          >
            <span>Explore Catalog</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Line items */}
          <div className="lg:col-span-8">
            <div className="mb-6 rounded-xl border border-border bg-surface-subtle px-5 py-4">
              {remainingForFreeShipping > 0 ? (
                <p className="text-sm text-muted">
                  You&apos;re{" "}
                  <span className="font-semibold tabular-nums text-foreground">
                    {formatCurrency(remainingForFreeShipping)}
                  </span>{" "}
                  away from complimentary express shipping.
                </p>
              ) : (
                <p className="text-sm font-medium text-accent">
                  Complimentary express shipping unlocked.
                </p>
              )}
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <ul className="divide-y divide-border border-y border-border">
              {items.map((item) => (
                <li
                  key={item.sku}
                  className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xl bg-surface sm:w-28"
                  >
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="112px"
                      className="object-cover object-center"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                        {item.category}
                      </p>
                      <Link
                        href={`/products/${item.slug}`}
                        className="mt-0.5 block text-base font-medium text-foreground hover:text-muted"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        {item.variantName} ·{" "}
                        <span className="font-mono">{item.sku}</span>
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Unit price: {formatCurrency(item.unitPrice)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end sm:gap-3">
                      <p className="text-base font-semibold tabular-nums text-foreground">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </p>

                      <div className="flex items-center gap-3">
                        <div className="inline-flex h-9 items-center rounded-full border border-border">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                            className="inline-flex h-full w-9 items-center justify-center rounded-l-full text-foreground transition-colors hover:bg-surface"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <MinusIcon className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-semibold tabular-nums text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                            className="inline-flex h-full w-9 items-center justify-center rounded-r-full text-foreground transition-colors hover:bg-surface"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <PlusIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.sku)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-foreground hover:text-foreground"
                          aria-label={`Remove ${item.name}`}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Summary sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
            <div className="rounded-2xl border border-border bg-white p-6">
              <h2 className="text-base font-semibold text-foreground">
                Order Summary
              </h2>

              <dl className="mt-5 space-y-3 border-b border-border pb-5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Items ({itemCount})</dt>
                  <dd className="font-medium tabular-nums text-foreground">
                    {formatCurrency(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Estimated Shipping</dt>
                  <dd className="font-medium text-foreground">
                    {remainingForFreeShipping === 0 ? "Free" : "Calculated later"}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Taxes</dt>
                  <dd className="text-muted">Calculated later</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-foreground">
                  Subtotal
                </span>
                <span className="text-xl font-semibold tabular-nums text-foreground">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                <span>Proceed to Checkout</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>

              <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
                Simulated checkout — no real payment or external API calls.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-subtle p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Persistent Identifiers
              </h3>
              <p className="mt-1 text-xs text-muted">
                Stored in <code className="font-mono">localStorage</code> for
                upcoming Recoverly event tracking.
              </p>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 py-2">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-medium uppercase tracking-wider text-muted">
                      Cart ID
                    </span>
                    <span className="block truncate font-mono text-[11px] text-foreground">
                      {cartId || "Initializing..."}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyIdentifier(cartId, "cart")}
                    className="shrink-0 rounded-md p-1.5 text-muted hover:bg-surface hover:text-foreground"
                    aria-label="Copy Cart ID"
                  >
                    {copiedField === "cart" ? (
                      <CheckIcon className="h-3.5 w-3.5 text-accent" />
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 py-2">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-medium uppercase tracking-wider text-muted">
                      Session ID
                    </span>
                    <span className="block truncate font-mono text-[11px] text-foreground">
                      {sessionId || "Initializing..."}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyIdentifier(sessionId, "session")}
                    className="shrink-0 rounded-md p-1.5 text-muted hover:bg-surface hover:text-foreground"
                    aria-label="Copy Session ID"
                  >
                    {copiedField === "session" ? (
                      <CheckIcon className="h-3.5 w-3.5 text-accent" />
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      <EventHistoryPanel defaultOpen={true} />
    </div>
  );
}
