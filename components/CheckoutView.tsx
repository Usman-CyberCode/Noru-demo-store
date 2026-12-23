"use client";

import Image from "next/image";
import Link from "next/link";
import {
  startTransition,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useCart } from "@/context/CartContext";
import type { CheckoutCustomer, CheckoutRecord } from "@/types/checkout";
import {
  computeCustomerSignature,
  computeItemCount,
  computeShippingAmount,
  createCheckoutRecord,
  createOrderNumber,
  EMPTY_CUSTOMER,
  hasEnteredCustomerDetails,
  validateCheckoutForm,
  type CheckoutFormErrors,
} from "@/lib/checkout";
import {
  clearPersistedCheckout,
  loadPersistedCheckout,
  savePersistedCheckout,
} from "@/lib/storage";
import { emitCheckoutEvent } from "@/lib/cart-events";
import { formatCurrency } from "@/lib/format";
import { EventHistoryPanel } from "@/components/EventHistoryPanel";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  LockIcon,
} from "@/components/Icons";

const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "Germany",
  "Netherlands",
  "Japan",
  "Singapore",
];

const SAMPLE_CUSTOMER: CheckoutCustomer = {
  fullName: "Maya Lin",
  email: "maya.lin@example.com",
  phone: "+1 415 555 0194",
  address: {
    line1: "742 Valencia Street",
    line2: "Apt 4B",
    city: "San Francisco",
    state: "CA",
    postalCode: "94110",
    country: "United States",
  },
};

export function CheckoutView() {
  const {
    items,
    subtotal,
    cartId,
    sessionId,
    isHydrated: isCartHydrated,
    clearCart,
  } = useCart();

  const [record, setRecord] = useState<CheckoutRecord | null>(null);
  const [customer, setCustomer] = useState<CheckoutCustomer>(EMPTY_CUSTOMER);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [isCheckoutReady, setIsCheckoutReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<"cart" | "session" | "checkout" | null>(null);

  const startedGuardRef = useRef<string | null>(null);
  const updateTimerRef = useRef<number | null>(null);
  const recordRef = useRef<CheckoutRecord | null>(null);
  const customerRef = useRef<CheckoutCustomer>(EMPTY_CUSTOMER);

  useEffect(() => {
    recordRef.current = record;
  }, [record]);

  useEffect(() => {
    customerRef.current = customer;
  }, [customer]);

  // Clear pending debounce timer on unmount.
  useEffect(() => {
    return () => {
      if (updateTimerRef.current !== null) {
        window.clearTimeout(updateTimerRef.current);
      }
    };
  }, []);

  // Initialize or resume checkout linked to the current cart & session IDs.
  useEffect(() => {
    if (!isCartHydrated || !cartId || !sessionId) return;

    const existing = loadPersistedCheckout();

    // Case 1: User just completed an order and refreshed /checkout with an empty cart.
    if (existing && existing.status === "completed" && items.length === 0) {
      startTransition(() => {
        setRecord(existing);
        setCustomer(existing.customer);
        setIsCheckoutReady(true);
      });
      return;
    }

    // Case 2: Cart is empty and no completed confirmation to display.
    if (items.length === 0) {
      startTransition(() => {
        setRecord(null);
        setIsCheckoutReady(true);
      });
      return;
    }

    // Case 3: Resume active or abandoned checkout for the same cartId.
    if (
      existing &&
      existing.cartId === cartId &&
      (existing.status === "in_progress" || existing.status === "abandoned")
    ) {
      const shippingAmount = computeShippingAmount(subtotal);
      const total = Math.round((subtotal + shippingAmount) * 100) / 100;
      const nextSignature = computeCustomerSignature(existing.customer, items);
      const itemsChanged = nextSignature !== existing.lastUpdatedSignature;

      const hydratedRecord: CheckoutRecord = {
        ...existing,
        items,
        subtotal,
        shippingAmount,
        total,
        updatedAt: itemsChanged ? new Date().toISOString() : existing.updatedAt,
        lastUpdatedSignature: itemsChanged
          ? nextSignature
          : existing.lastUpdatedSignature,
        startedEventEmitted: true,
      };

      savePersistedCheckout(hydratedRecord);

      if (!existing.startedEventEmitted && startedGuardRef.current !== hydratedRecord.checkoutId) {
        startedGuardRef.current = hydratedRecord.checkoutId;
        emitCheckoutEvent("checkout_started", {
          cartId: hydratedRecord.cartId,
          sessionId: hydratedRecord.sessionId,
          checkoutId: hydratedRecord.checkoutId,
          customerEmail: hydratedRecord.customer.email,
          subtotal: hydratedRecord.subtotal,
          itemCount: computeItemCount(hydratedRecord.items),
          metadata: {
            resumed: false,
            shippingAmount: hydratedRecord.shippingAmount,
            total: hydratedRecord.total,
          },
        });
      } else if (itemsChanged && hydratedRecord.status === "in_progress") {
        emitCheckoutEvent("checkout_updated", {
          cartId: hydratedRecord.cartId,
          sessionId: hydratedRecord.sessionId,
          checkoutId: hydratedRecord.checkoutId,
          customerEmail: hydratedRecord.customer.email,
          subtotal: hydratedRecord.subtotal,
          itemCount: computeItemCount(hydratedRecord.items),
          metadata: {
            reason: "cart_items_changed",
            shippingAmount: hydratedRecord.shippingAmount,
            total: hydratedRecord.total,
          },
        });
      }

      startTransition(() => {
        setRecord(hydratedRecord);
        setCustomer(hydratedRecord.customer);
        setIsCheckoutReady(true);
      });
      return;
    }

    // Case 4: Fresh checkout for a new cart (or after starting a new order).
    const freshRecord = createCheckoutRecord({
      cartId,
      sessionId,
      items,
      subtotal,
      customer: EMPTY_CUSTOMER,
    });
    freshRecord.startedEventEmitted = true;
    savePersistedCheckout(freshRecord);

    if (startedGuardRef.current !== freshRecord.checkoutId) {
      startedGuardRef.current = freshRecord.checkoutId;
      emitCheckoutEvent("checkout_started", {
        cartId: freshRecord.cartId,
        sessionId: freshRecord.sessionId,
        checkoutId: freshRecord.checkoutId,
        subtotal: freshRecord.subtotal,
        itemCount: computeItemCount(freshRecord.items),
        metadata: {
          shippingAmount: freshRecord.shippingAmount,
          total: freshRecord.total,
        },
      });
    }

    startTransition(() => {
      setRecord(freshRecord);
      setCustomer(freshRecord.customer);
      setErrors({});
      setStatusNotice(null);
      setIsCheckoutReady(true);
    });
  }, [isCartHydrated, cartId, sessionId, items, subtotal]);

  const scheduleCheckoutUpdate = (nextCustomer: CheckoutCustomer) => {
    const active = recordRef.current;
    if (!active || active.status !== "in_progress") return;

    // Persist immediately so refreshes never lose typed customer details.
    const nextRecord: CheckoutRecord = {
      ...active,
      customer: nextCustomer,
      updatedAt: new Date().toISOString(),
    };
    recordRef.current = nextRecord;
    setRecord(nextRecord);
    savePersistedCheckout(nextRecord);

    if (updateTimerRef.current !== null) {
      window.clearTimeout(updateTimerRef.current);
    }

    updateTimerRef.current = window.setTimeout(() => {
      const latest = recordRef.current;
      if (!latest || latest.status !== "in_progress") return;

      const latestCustomer = customerRef.current;
      if (!hasEnteredCustomerDetails(latestCustomer)) return;

      const nextSignature = computeCustomerSignature(latestCustomer, latest.items);
      if (nextSignature === latest.lastUpdatedSignature) return;

      const committed: CheckoutRecord = {
        ...latest,
        customer: latestCustomer,
        updatedAt: new Date().toISOString(),
        lastUpdatedSignature: nextSignature,
      };
      recordRef.current = committed;
      setRecord(committed);
      savePersistedCheckout(committed);

      emitCheckoutEvent("checkout_updated", {
        cartId: committed.cartId,
        sessionId: committed.sessionId,
        checkoutId: committed.checkoutId,
        customerEmail: latestCustomer.email,
        subtotal: committed.subtotal,
        itemCount: computeItemCount(committed.items),
        metadata: {
          customerName: latestCustomer.fullName.trim() || undefined,
          hasPhone: Boolean(latestCustomer.phone.trim()),
          city: latestCustomer.address.city.trim() || undefined,
          country: latestCustomer.address.country.trim() || undefined,
          total: committed.total,
        },
      });
    }, 700);
  };

  const handleFieldChange = (
    field: "fullName" | "email" | "phone",
    value: string
  ) => {
    const nextCustomer: CheckoutCustomer = { ...customer, [field]: value };
    setCustomer(nextCustomer);
    setStatusNotice(null);
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    scheduleCheckoutUpdate(nextCustomer);
  };

  const handleAddressChange = (
    field: keyof CheckoutCustomer["address"],
    value: string
  ) => {
    const nextCustomer: CheckoutCustomer = {
      ...customer,
      address: { ...customer.address, [field]: value },
    };
    setCustomer(nextCustomer);
    setStatusNotice(null);
    if (field !== "line2" && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    scheduleCheckoutUpdate(nextCustomer);
  };

  const handleFillSampleCustomer = () => {
    if (!record || record.status !== "in_progress") return;
    setCustomer(SAMPLE_CUSTOMER);
    setErrors({});
    setStatusNotice("Sample customer details populated.");
    scheduleCheckoutUpdate(SAMPLE_CUSTOMER);
  };

  const flushPendingUpdateIfChanged = (active: CheckoutRecord): CheckoutRecord => {
    if (updateTimerRef.current !== null) {
      window.clearTimeout(updateTimerRef.current);
      updateTimerRef.current = null;
    }

    const latestSignature = computeCustomerSignature(customer, active.items);
    if (
      active.status === "in_progress" &&
      hasEnteredCustomerDetails(customer) &&
      latestSignature !== active.lastUpdatedSignature
    ) {
      const updated: CheckoutRecord = {
        ...active,
        customer,
        updatedAt: new Date().toISOString(),
        lastUpdatedSignature: latestSignature,
      };
      recordRef.current = updated;
      savePersistedCheckout(updated);
      emitCheckoutEvent("checkout_updated", {
        cartId: updated.cartId,
        sessionId: updated.sessionId,
        checkoutId: updated.checkoutId,
        customerEmail: customer.email,
        subtotal: updated.subtotal,
        itemCount: computeItemCount(updated.items),
        metadata: {
          flushedBeforeTransition: true,
          total: updated.total,
        },
      });
      return updated;
    }

    return { ...active, customer };
  };

  const handleMarkAbandoned = () => {
    if (!record) return;
    if (record.status === "completed") return;
    if (record.status === "abandoned" && record.abandonedEventEmitted) {
      setStatusNotice("This checkout is already marked as abandoned.");
      return;
    }

    const synced = flushPendingUpdateIfChanged(record);
    const now = new Date().toISOString();

    const abandonedRecord: CheckoutRecord = {
      ...synced,
      status: "abandoned",
      abandonedAt: now,
      updatedAt: now,
      abandonedEventEmitted: true,
    };

    recordRef.current = abandonedRecord;
    setRecord(abandonedRecord);
    savePersistedCheckout(abandonedRecord);

    emitCheckoutEvent("checkout_abandoned", {
      cartId: abandonedRecord.cartId,
      sessionId: abandonedRecord.sessionId,
      checkoutId: abandonedRecord.checkoutId,
      customerEmail: abandonedRecord.customer.email,
      subtotal: abandonedRecord.subtotal,
      itemCount: computeItemCount(abandonedRecord.items),
      metadata: {
        source: "manual_simulation",
        total: abandonedRecord.total,
        hasContactEmail: Boolean(abandonedRecord.customer.email.trim()),
      },
    });

    setStatusNotice(
      "Checkout marked as abandoned. Cart items and form details remain saved in localStorage."
    );
  };

  const handleResumeCheckout = () => {
    if (!record || record.status !== "abandoned") return;

    const resumed: CheckoutRecord = {
      ...record,
      status: "in_progress",
      abandonedEventEmitted: false,
      updatedAt: new Date().toISOString(),
    };

    recordRef.current = resumed;
    setRecord(resumed);
    savePersistedCheckout(resumed);
    setStatusNotice("Checkout resumed. Continue editing or complete your simulated order.");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!record || record.status === "completed" || isSubmitting) return;

    const validationErrors = validateCheckoutForm(customer);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatusNotice("Please complete the highlighted required fields.");
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setStatusNotice(null);

    const synced = flushPendingUpdateIfChanged(record);

    window.setTimeout(() => {
      if (synced.completedEventEmitted || synced.status === "completed") {
        setIsSubmitting(false);
        return;
      }

      const now = new Date().toISOString();
      const orderNumber = createOrderNumber(synced.checkoutId);

      const completedRecord: CheckoutRecord = {
        ...synced,
        status: "completed",
        customer,
        orderNumber,
        completedAt: now,
        updatedAt: now,
        completedEventEmitted: true,
      };

      recordRef.current = completedRecord;
      savePersistedCheckout(completedRecord);
      setRecord(completedRecord);

      emitCheckoutEvent("checkout_completed", {
        cartId: completedRecord.cartId,
        sessionId: completedRecord.sessionId,
        checkoutId: completedRecord.checkoutId,
        customerEmail: completedRecord.customer.email,
        subtotal: completedRecord.subtotal,
        itemCount: computeItemCount(completedRecord.items),
        metadata: {
          orderNumber,
          paymentMode: "simulated_no_charge",
          shippingAmount: completedRecord.shippingAmount,
          total: completedRecord.total,
          shippingCity: completedRecord.customer.address.city.trim(),
          shippingCountry: completedRecord.customer.address.country.trim(),
        },
      });

      // Clear cart and rotate cartId for the next shopping journey.
      clearCart();
      setIsSubmitting(false);
    }, 400);
  };

  const handleResetAfterCompletion = () => {
    clearPersistedCheckout();
    setRecord(null);
    setCustomer(EMPTY_CUSTOMER);
    setErrors({});
    setStatusNotice(null);
  };

  const copyIdentifier = async (
    value: string,
    field: "cart" | "session" | "checkout"
  ) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  if (!isCartHydrated || !isCheckoutReady) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-surface" />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-2xl bg-surface lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-2xl bg-surface lg:col-span-5" />
        </div>
      </div>
    );
  }

  // Empty cart with no completed order confirmation to show.
  if (!record) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="rounded-2xl border border-dashed border-border bg-surface-subtle px-6 py-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-muted shadow-xs">
            <BagIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">
            Your bag is empty
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Add at least one object from the NORU catalog before starting a
            simulated checkout session.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-sm font-medium text-white transition-colors hover:bg-accent"
            >
              <span>Browse Catalog</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/cart"
              className="inline-flex h-12 items-center rounded-full border border-border bg-white px-6 text-sm font-medium text-foreground transition-colors hover:border-foreground"
            >
              View Cart
            </Link>
          </div>
        </div>

        <EventHistoryPanel defaultOpen={true} />
      </div>
    );
  }

  // Completed simulated order confirmation view.
  if (record.status === "completed") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-border bg-white p-8 sm:p-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white">
              <CheckIcon className="h-6 w-6" />
            </div>

            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              Simulated Order Confirmed · No Charge
            </p>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
              Thank you, {record.customer.fullName.split(" ")[0]}.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Your simulated checkout completed successfully. The cart has been
              cleared and a fresh cart ID has been prepared for your next
              shopping journey.
            </p>

            <div className="mt-7 grid gap-4 rounded-xl border border-border bg-surface-subtle p-5 text-xs sm:grid-cols-3">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Order Reference
                </span>
                <span className="mt-1 block font-mono text-sm font-semibold text-foreground">
                  {record.orderNumber}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Original Cart ID
                </span>
                <span
                  className="mt-1 block truncate font-mono text-[11px] text-foreground"
                  title={record.cartId}
                >
                  {record.cartId}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Checkout ID
                </span>
                <span
                  className="mt-1 block truncate font-mono text-[11px] text-foreground"
                  title={record.checkoutId}
                >
                  {record.checkoutId}
                </span>
              </div>
            </div>

            <div className="mt-7 grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Customer &amp; Contact
                </h2>
                <p className="mt-2 text-sm font-medium text-foreground">
                  {record.customer.fullName}
                </p>
                <p className="text-sm text-muted">{record.customer.email}</p>
                <p className="text-sm text-muted">{record.customer.phone}</p>
              </div>
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Shipping Address
                </h2>
                <p className="mt-2 text-sm text-foreground">
                  {record.customer.address.line1}
                  {record.customer.address.line2
                    ? `, ${record.customer.address.line2}`
                    : ""}
                </p>
                <p className="text-sm text-muted">
                  {record.customer.address.city}, {record.customer.address.state}{" "}
                  {record.customer.address.postalCode}
                </p>
                <p className="text-sm text-muted">
                  {record.customer.address.country}
                </p>
              </div>
            </div>

            <div className="mt-7 border-t border-border pt-6">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Order Snapshot
              </h2>
              <ul className="mt-4 divide-y divide-border">
                {record.items.map((item) => (
                  <li
                    key={item.sku}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-surface">
                        <Image
                          src={item.image}
                          alt={item.imageAlt}
                          fill
                          sizes="44px"
                          className="object-cover object-center"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted">
                          {item.variantName} · Qty {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 font-medium tabular-nums text-foreground">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatCurrency(record.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {record.shippingAmount === 0
                      ? "Free"
                      : formatCurrency(record.shippingAmount)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-base font-semibold text-foreground">
                  <span>Simulated Total</span>
                  <span className="tabular-nums">{formatCurrency(record.total)}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                onClick={handleResetAfterCompletion}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                <span>Continue Shopping</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/cart"
                className="inline-flex h-12 items-center rounded-full border border-border bg-white px-6 text-sm font-medium text-foreground transition-colors hover:border-foreground"
              >
                Inspect New Cart
              </Link>
            </div>
          </div>
        </div>

        <EventHistoryPanel defaultOpen={true} defaultFilter="checkout" />
      </div>
    );
  }

  const isAbandoned = record.status === "abandoned";
  const inputBase =
    "mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-foreground placeholder:text-muted/70 transition-colors focus:border-foreground focus:outline-none disabled:bg-surface disabled:text-muted";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>Back to Cart</span>
          </Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-muted">
            Phase 2 simulation — enter shipping details to record checkout events locally.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              isAbandoned
                ? "border-amber-300 bg-amber-50 text-amber-900"
                : "border-border bg-surface-subtle text-foreground"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isAbandoned ? "bg-amber-600" : "bg-accent"
              }`}
              aria-hidden="true"
            />
            {isAbandoned ? "Abandoned" : "In Progress"}
          </span>
        </div>
      </div>

      {isAbandoned && (
        <div
          role="status"
          className="mt-6 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                This checkout is marked as abandoned
              </p>
              <p className="mt-0.5 text-xs text-amber-900/80">
                A <code className="font-mono">checkout_abandoned</code> event was
                recorded while preserving your cart items and form fields. Resume
                to edit or complete your order.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResumeCheckout}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-foreground px-5 text-xs font-medium text-white transition-colors hover:bg-accent"
          >
            Resume Checkout
          </button>
        </div>
      )}

      {statusNotice && !isAbandoned && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-border bg-surface-subtle px-4 py-3 text-xs font-medium text-foreground"
        >
          {statusNotice}
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Checkout form */}
        <div className="space-y-6 lg:col-span-7">
          <form onSubmit={handleSubmit} noValidate className="space-y-8">
            {/* Contact info */}
            <section className="rounded-2xl border border-border bg-white p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    1. Contact Information
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    Used to associate customer identity with checkout events.
                  </p>
                </div>
                {!isAbandoned && (
                  <button
                    type="button"
                    onClick={handleFillSampleCustomer}
                    className="rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:border-foreground"
                  >
                    Fill Sample Data
                  </button>
                )}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-medium text-foreground"
                  >
                    Full Name <span className="text-muted">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    disabled={isAbandoned}
                    value={customer.fullName}
                    onChange={(e) => handleFieldChange("fullName", e.target.value)}
                    placeholder="Maya Lin"
                    className={`${inputBase} ${
                      errors.fullName ? "border-red-500" : "border-border"
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium text-foreground"
                  >
                    Email Address <span className="text-muted">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    disabled={isAbandoned}
                    value={customer.email}
                    onChange={(e) => handleFieldChange("email", e.target.value)}
                    placeholder="maya@example.com"
                    className={`${inputBase} ${
                      errors.email ? "border-red-500" : "border-border"
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-medium text-foreground"
                  >
                    Phone Number <span className="text-muted">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    disabled={isAbandoned}
                    value={customer.phone}
                    onChange={(e) => handleFieldChange("phone", e.target.value)}
                    placeholder="+1 415 555 0194"
                    className={`${inputBase} ${
                      errors.phone ? "border-red-500" : "border-border"
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Shipping address */}
            <section className="rounded-2xl border border-border bg-white p-6 sm:p-7">
              <h2 className="text-base font-semibold text-foreground">
                2. Shipping Address
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Simulated delivery destination — nothing will be shipped.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="line1"
                    className="block text-xs font-medium text-foreground"
                  >
                    Street Address <span className="text-muted">*</span>
                  </label>
                  <input
                    id="line1"
                    type="text"
                    autoComplete="street-address"
                    disabled={isAbandoned}
                    value={customer.address.line1}
                    onChange={(e) => handleAddressChange("line1", e.target.value)}
                    placeholder="742 Valencia Street"
                    className={`${inputBase} ${
                      errors.line1 ? "border-red-500" : "border-border"
                    }`}
                  />
                  {errors.line1 && (
                    <p className="mt-1 text-xs text-red-600">{errors.line1}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="line2"
                    className="block text-xs font-medium text-foreground"
                  >
                    Apartment, Suite, etc.{" "}
                    <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    id="line2"
                    type="text"
                    autoComplete="address-line2"
                    disabled={isAbandoned}
                    value={customer.address.line2}
                    onChange={(e) => handleAddressChange("line2", e.target.value)}
                    placeholder="Apt 4B"
                    className={`${inputBase} border-border`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="block text-xs font-medium text-foreground"
                  >
                    City <span className="text-muted">*</span>
                  </label>
                  <input
                    id="city"
                    type="text"
                    autoComplete="address-level2"
                    disabled={isAbandoned}
                    value={customer.address.city}
                    onChange={(e) => handleAddressChange("city", e.target.value)}
                    placeholder="San Francisco"
                    className={`${inputBase} ${
                      errors.city ? "border-red-500" : "border-border"
                    }`}
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-red-600">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="state"
                    className="block text-xs font-medium text-foreground"
                  >
                    State / Province <span className="text-muted">*</span>
                  </label>
                  <input
                    id="state"
                    type="text"
                    autoComplete="address-level1"
                    disabled={isAbandoned}
                    value={customer.address.state}
                    onChange={(e) => handleAddressChange("state", e.target.value)}
                    placeholder="CA"
                    className={`${inputBase} ${
                      errors.state ? "border-red-500" : "border-border"
                    }`}
                  />
                  {errors.state && (
                    <p className="mt-1 text-xs text-red-600">{errors.state}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="postalCode"
                    className="block text-xs font-medium text-foreground"
                  >
                    Postal Code <span className="text-muted">*</span>
                  </label>
                  <input
                    id="postalCode"
                    type="text"
                    autoComplete="postal-code"
                    disabled={isAbandoned}
                    value={customer.address.postalCode}
                    onChange={(e) =>
                      handleAddressChange("postalCode", e.target.value)
                    }
                    placeholder="94110"
                    className={`${inputBase} ${
                      errors.postalCode ? "border-red-500" : "border-border"
                    }`}
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.postalCode}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="country"
                    className="block text-xs font-medium text-foreground"
                  >
                    Country <span className="text-muted">*</span>
                  </label>
                  <select
                    id="country"
                    autoComplete="country-name"
                    disabled={isAbandoned}
                    value={customer.address.country}
                    onChange={(e) =>
                      handleAddressChange("country", e.target.value)
                    }
                    className={`${inputBase} ${
                      errors.country ? "border-red-500" : "border-border"
                    }`}
                  >
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  {errors.country && (
                    <p className="mt-1 text-xs text-red-600">{errors.country}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Simulated payment block */}
            <section className="rounded-2xl border border-border bg-white p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    3. Payment Method
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    No real payment processing is performed in this demo store.
                  </p>
                </div>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-foreground">
                  <LockIcon className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-border bg-surface-subtle p-4 text-xs leading-relaxed text-muted">
                <p className="font-semibold text-foreground">
                  Simulated Order Mode (No Card Required)
                </p>
                <p className="mt-1">
                  Submitting this form records a{" "}
                  <code className="font-mono text-foreground">
                    checkout_completed
                  </code>{" "}
                  event locally, clears your shopping bag, and displays an order
                  confirmation receipt.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={isAbandoned || isSubmitting}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-7 text-sm font-medium text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>
                    {isSubmitting
                      ? "Completing Simulated Order…"
                      : `Complete Simulated Order · ${formatCurrency(record.total)}`}
                  </span>
                  {!isSubmitting && <ArrowRightIcon className="h-4 w-4" />}
                </button>
              </div>
            </section>
          </form>

          {/* Explicit abandonment simulation card */}
          <section className="rounded-2xl border border-dashed border-border bg-surface-subtle p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-white text-foreground">
                  <ClockIcon className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Simulate Checkout Abandonment
                  </h2>
                  <p className="mt-1 max-w-lg text-xs leading-relaxed text-muted">
                    Browser tab closure cannot always be detected reliably from
                    client-side JavaScript. Use this control to reliably record{" "}
                    <code className="font-mono text-foreground">
                      checkout_abandoned
                    </code>{" "}
                    during testing while keeping your cart and form data saved.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {isAbandoned ? (
                  <button
                    type="button"
                    onClick={handleResumeCheckout}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-foreground px-5 text-xs font-medium text-white transition-colors hover:bg-accent"
                  >
                    Resume Checkout
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleMarkAbandoned}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-foreground/30 bg-white px-5 text-xs font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface"
                  >
                    Mark Checkout Abandoned
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right: Sticky order summary & identifiers */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-white p-6">
            <h2 className="text-base font-semibold text-foreground">
              Order Summary
            </h2>

            <ul className="mt-5 divide-y divide-border">
              {record.items.map((item) => (
                <li key={item.sku} className="flex gap-3.5 py-3.5 first:pt-0">
                  <div className="relative h-20 w-[60px] shrink-0 overflow-hidden rounded-lg bg-surface">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="60px"
                      className="object-cover object-center"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium leading-snug text-foreground">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted">
                          {item.variantName} · Qty {item.quantity}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium tabular-nums text-foreground">
                  {formatCurrency(record.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="font-medium tabular-nums text-foreground">
                  {record.shippingAmount === 0
                    ? "Free"
                    : formatCurrency(record.shippingAmount)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Estimated Taxes</dt>
                <dd className="text-muted">$0 (simulated)</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
              <span className="text-sm font-semibold text-foreground">Total</span>
              <span className="text-xl font-semibold tabular-nums text-foreground">
                {formatCurrency(record.total)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface-subtle p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Linked Identifiers
            </h3>
            <p className="mt-1 text-xs text-muted">
              Persisted in <code className="font-mono">localStorage</code> and
              attached to every emitted event.
            </p>

            <div className="mt-4 space-y-2.5">
              {(
                [
                  { key: "checkout", label: "Checkout ID", value: record.checkoutId },
                  { key: "cart", label: "Cart ID", value: record.cartId },
                  { key: "session", label: "Session ID", value: record.sessionId },
                ] as const
              ).map(({ key, label, value }) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <span className="block text-[10px] font-medium uppercase tracking-wider text-muted">
                      {label}
                    </span>
                    <span className="block truncate font-mono text-[11px] text-foreground">
                      {value}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyIdentifier(value, key)}
                    className="shrink-0 rounded-md p-1.5 text-muted hover:bg-surface hover:text-foreground"
                    aria-label={`Copy ${label}`}
                  >
                    {copiedField === key ? (
                      <CheckIcon className="h-3.5 w-3.5 text-accent" />
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <EventHistoryPanel defaultOpen={true} />
    </div>
  );
}
