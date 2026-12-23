"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from "@/lib/format";
import {
  ArrowRightIcon,
  BagIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/Icons";

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercent = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <button
        type="button"
        onClick={closeCart}
        className="animate-fade-in fixed inset-0 bg-foreground/35 backdrop-blur-[2px]"
        aria-label="Close shopping cart"
      />

      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Your Bag
            </h2>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-surface px-1.5 text-[11px] font-semibold tabular-nums text-foreground">
              {itemCount}
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface"
            aria-label="Close cart drawer"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-border bg-surface-subtle px-6 py-3">
          {remainingForFreeShipping > 0 ? (
            <p className="text-xs text-muted">
              Add{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {formatCurrency(remainingForFreeShipping)}
              </span>{" "}
              more for complimentary express shipping.
            </p>
          ) : (
            <p className="text-xs font-medium text-accent">
              You&apos;ve unlocked complimentary express shipping.
            </p>
          )}
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
                <BagIcon className="h-6 w-6" />
              </div>
              <p className="mt-4 text-base font-medium text-foreground">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-[240px] text-sm text-muted">
                Explore our collection of audio, workspace, carry, and home essentials.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                <span>Browse Catalog</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.sku} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-lg bg-surface"
                  >
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="72px"
                      className="object-cover object-center"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-medium leading-snug text-foreground hover:text-muted"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted">
                          {item.variantName}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex h-8 items-center rounded-full border border-border">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                          className="inline-flex h-full w-8 items-center justify-center rounded-l-full text-foreground transition-colors hover:bg-surface"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <MinusIcon className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-medium tabular-nums text-foreground">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                          className="inline-flex h-full w-8 items-center justify-center rounded-r-full text-foreground transition-colors hover:bg-surface"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.sku)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-surface hover:text-foreground"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-white px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Subtotal</span>
              <span className="text-base font-semibold tabular-nums text-foreground">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Simulated checkout available — no real payment required.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                <span>Proceed to Checkout</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/cart"
                onClick={closeCart}
                className="inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-white text-xs font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface"
              >
                View Full Cart
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="inline-flex h-9 w-full items-center justify-center rounded-full text-xs font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
