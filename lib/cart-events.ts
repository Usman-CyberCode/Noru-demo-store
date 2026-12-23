import type { CartEventPayload, CartEventType, CartItem } from "@/types/cart";
import type {
  CheckoutEventType,
  StorefrontEventRecord,
} from "@/types/checkout";
import { STORE_CURRENCY } from "@/lib/format";
import {
  createStableId,
  loadEventHistory,
  saveEventHistory,
} from "@/lib/storage";

export type CartEventListener = (event: CartEventPayload) => void;
export type EventHistoryListener = (events: StorefrontEventRecord[]) => void;

/**
 * Transport interface for future Recoverly API integration (Phase 3).
 * Register an HTTP transport via `registerEventTransport` once the API is ready.
 * In Phase 2, events are recorded locally in localStorage only.
 */
export interface EventTransport {
  name: string;
  send: (event: StorefrontEventRecord) => void | Promise<void>;
}

export interface CartEventContext {
  cartId: string;
  sessionId: string;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  metadata?: CartEventPayload["metadata"];
}

export interface CheckoutEventContext {
  cartId: string;
  sessionId: string;
  checkoutId: string;
  customerEmail?: string;
  subtotal: number;
  itemCount: number;
  metadata?: Record<string, unknown>;
}

const cartListeners = new Set<CartEventListener>();
const historyListeners = new Set<EventHistoryListener>();
const transports = new Set<EventTransport>();

function notifyHistoryListeners(events: StorefrontEventRecord[]): void {
  historyListeners.forEach((listener) => {
    try {
      listener(events);
    } catch {
      // Never break storefront flows due to inspector subscribers.
    }
  });
}

function recordAndDispatch(record: StorefrontEventRecord): StorefrontEventRecord {
  if (typeof window !== "undefined") {
    const current = loadEventHistory();
    const next = [record, ...current];
    saveEventHistory(next);
    notifyHistoryListeners(next);
  }

  transports.forEach((transport) => {
    try {
      void transport.send(record);
    } catch {
      // Isolate external transport failures from storefront state.
    }
  });

  return record;
}

export function registerEventTransport(transport: EventTransport): () => void {
  transports.add(transport);
  return () => {
    transports.delete(transport);
  };
}

export function subscribeToCartEvents(listener: CartEventListener): () => void {
  cartListeners.add(listener);
  return () => {
    cartListeners.delete(listener);
  };
}

export function subscribeToEventHistory(
  listener: EventHistoryListener
): () => void {
  historyListeners.add(listener);
  return () => {
    historyListeners.delete(listener);
  };
}

export function getEventHistory(): StorefrontEventRecord[] {
  return loadEventHistory();
}

export function clearEventHistory(): void {
  saveEventHistory([]);
  notifyHistoryListeners([]);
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

  // Skip logging empty cart_initialized spam when no cart ID is assigned yet.
  if (payload.cartId) {
    recordAndDispatch({
      eventId: createStableId("evt"),
      eventType: payload.eventType,
      occurredAt: payload.occurredAt,
      cartId: payload.cartId,
      sessionId: payload.sessionId,
      currency: payload.currency,
      subtotal: payload.subtotal,
      itemCount: payload.itemCount,
      metadata: payload.metadata as Record<string, unknown> | undefined,
    });
  }

  cartListeners.forEach((listener) => {
    try {
      listener(payload);
    } catch {
      // Never let an event subscriber break storefront cart mutations.
    }
  });

  return payload;
}

export function emitCheckoutEvent(
  eventType: CheckoutEventType,
  context: CheckoutEventContext
): StorefrontEventRecord {
  const record: StorefrontEventRecord = {
    eventId: createStableId("evt"),
    eventType,
    occurredAt: new Date().toISOString(),
    cartId: context.cartId,
    sessionId: context.sessionId,
    checkoutId: context.checkoutId,
    customerEmail: context.customerEmail?.trim() || undefined,
    currency: STORE_CURRENCY,
    subtotal: context.subtotal,
    itemCount: context.itemCount,
    metadata: context.metadata,
  };

  return recordAndDispatch(record);
}
