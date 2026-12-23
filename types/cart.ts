export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  category: string;
  variantId: string;
  variantName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  image: string;
  imageAlt: string;
}

export interface CartSession {
  cartId: string;
  sessionId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedCartState {
  session: CartSession;
  items: CartItem[];
}

export interface CartSnapshot {
  cartId: string;
  sessionId: string;
  currency: string;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  updatedAt: string;
}

/**
 * Event shape prepared for future Recoverly API integration (Phase 2).
 * No external requests are dispatched in Phase 1.
 */
export type CartEventType =
  | "cart_initialized"
  | "product_viewed"
  | "item_added"
  | "item_updated"
  | "item_removed"
  | "cart_cleared";

export interface CartEventPayload {
  eventType: CartEventType;
  occurredAt: string;
  cartId: string;
  sessionId: string;
  currency: string;
  subtotal: number;
  itemCount: number;
  metadata?: {
    productId?: string;
    variantId?: string;
    sku?: string;
    quantity?: number;
    previousQuantity?: number;
    unitPrice?: number;
  };
}
