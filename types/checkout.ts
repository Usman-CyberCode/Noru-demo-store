import type { CartEventType, CartItem } from "@/types/cart";

export type CheckoutStatus = "in_progress" | "abandoned" | "completed";

export type CheckoutEventType =
  | "checkout_started"
  | "checkout_updated"
  | "checkout_abandoned"
  | "checkout_completed";

export type StorefrontEventType = CartEventType | CheckoutEventType;

export interface ShippingAddress {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CheckoutCustomer {
  fullName: string;
  email: string;
  phone: string;
  address: ShippingAddress;
}

export interface CheckoutRecord {
  checkoutId: string;
  cartId: string;
  sessionId: string;
  status: CheckoutStatus;
  customer: CheckoutCustomer;
  items: CartItem[];
  currency: string;
  subtotal: number;
  shippingAmount: number;
  total: number;
  orderNumber?: string;
  startedAt: string;
  updatedAt: string;
  abandonedAt?: string;
  completedAt?: string;
  startedEventEmitted: boolean;
  abandonedEventEmitted: boolean;
  completedEventEmitted: boolean;
  lastUpdatedSignature: string;
}

export interface StorefrontEventRecord {
  eventId: string;
  eventType: StorefrontEventType;
  occurredAt: string;
  cartId: string;
  sessionId: string;
  checkoutId?: string;
  customerEmail?: string;
  currency: string;
  subtotal: number;
  itemCount: number;
  metadata?: Record<string, unknown>;
}
