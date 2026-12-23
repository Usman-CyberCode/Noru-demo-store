import type { CartEventPayload, CartEventType, CartItem } from "@/types/cart";
import { STORE_CURRENCY } from "@/lib/format";

export type CartEventListener = (event: CartEventPayload) => void;

export interface CartEventContext {
  cartId: string;
  sessionId: string;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  metadata?: CartEventPayload["metadata"];
}

/**
 * Clean architectural adapter for future Recoverly API integration (Phase 2).
 * In Phase 1, events are constructed in a normalized shape and notified only to
 * local in-memory listeners — zero network requests are made.
 */
const listeners = new Set<CartEventListener>();

export function subscribeToCartEvents(listener: CartEventListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function buildCartEvent(
  eventType: CartEventType,
  context: CartEventContext
): CartEventPayload {
  return {
    eventType,
    occurredAt: new Date().toISOString(),
    cartId: context.cartId,
    sessionId: context.sessionId,
    currency: STORE_CURRENCY,
    subtotal: context.subtotal,
    itemCount: context.itemCount,
    metadata: context.metadata,
  };
}

export function emitCartEvent(
  eventType: CartEventType,
  context: CartEventContext
): CartEventPayload {
  const payload = buildCartEvent(eventType, context);

  listeners.forEach((listener) => {
    try {
      listener(payload);
    } catch {
      // Never let an event subscriber break storefront cart mutations.
    }
  });

  return payload;
}
