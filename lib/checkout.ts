import type { CartItem } from "@/types/cart";
import type { CheckoutCustomer, CheckoutRecord } from "@/types/checkout";
import { FREE_SHIPPING_THRESHOLD, STORE_CURRENCY } from "@/lib/format";
import { createStableId } from "@/lib/storage";

export const STANDARD_SHIPPING_AMOUNT = 12;

export const EMPTY_CUSTOMER: CheckoutCustomer = {
  fullName: "",
  email: "",
  phone: "",
  address: {
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  },
};

export type CheckoutFormErrors = Partial<{
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}>;

export function computeShippingAmount(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_AMOUNT;
}

export function computeItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function computeCustomerSignature(
  customer: CheckoutCustomer,
  items?: CartItem[]
): string {
  const normalized = {
    fullName: customer.fullName.trim(),
    email: customer.email.trim().toLowerCase(),
    phone: customer.phone.trim(),
    line1: customer.address.line1.trim(),
    line2: customer.address.line2.trim(),
    city: customer.address.city.trim(),
    state: customer.address.state.trim(),
    postalCode: customer.address.postalCode.trim(),
    country: customer.address.country.trim(),
    cartDigest: items
      ? items.map((item) => `${item.sku}:${item.quantity}`).join("|")
      : "",
  };
  return JSON.stringify(normalized);
}

export function hasEnteredCustomerDetails(customer: CheckoutCustomer): boolean {
  return Boolean(
    customer.fullName.trim() ||
      customer.email.trim() ||
      customer.phone.trim() ||
      customer.address.line1.trim() ||
      customer.address.city.trim() ||
      customer.address.state.trim() ||
      customer.address.postalCode.trim()
  );
}

export function validateCheckoutForm(
  customer: CheckoutCustomer
): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!customer.fullName.trim()) {
    errors.fullName = "Please enter your full name.";
  }

  if (!customer.email.trim()) {
    errors.email = "Email is required for order updates.";
  } else if (!emailPattern.test(customer.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!customer.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (customer.phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Please enter a valid phone number.";
  }

  if (!customer.address.line1.trim()) {
    errors.line1 = "Street address is required.";
  }

  if (!customer.address.city.trim()) {
    errors.city = "City is required.";
  }

  if (!customer.address.state.trim()) {
    errors.state = "State or province is required.";
  }

  if (!customer.address.postalCode.trim()) {
    errors.postalCode = "Postal code is required.";
  }

  if (!customer.address.country.trim()) {
    errors.country = "Country is required.";
  }

  return errors;
}

export function createOrderNumber(checkoutId: string): string {
  const suffix = checkoutId
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(-6)
    .toUpperCase();
  return `NRU-2026-${suffix || "000001"}`;
}

export function createCheckoutRecord(params: {
  cartId: string;
  sessionId: string;
  items: CartItem[];
  subtotal: number;
  customer?: CheckoutCustomer;
}): CheckoutRecord {
  const now = new Date().toISOString();
  const shippingAmount = computeShippingAmount(params.subtotal);
  const customer = params.customer ?? EMPTY_CUSTOMER;

  return {
    checkoutId: createStableId("chk"),
    cartId: params.cartId,
    sessionId: params.sessionId,
    status: "in_progress",
    customer,
    items: params.items,
    currency: STORE_CURRENCY,
    subtotal: params.subtotal,
    shippingAmount,
    total: Math.round((params.subtotal + shippingAmount) * 100) / 100,
    startedAt: now,
    updatedAt: now,
    startedEventEmitted: false,
    abandonedEventEmitted: false,
    completedEventEmitted: false,
    lastUpdatedSignature: computeCustomerSignature(customer, params.items),
  };
}
