import type { CartSession, PersistedCartState, CartItem } from "@/types/cart";
import type { CheckoutRecord, StorefrontEventRecord } from "@/types/checkout";

export const CART_STORAGE_KEY = "noru_store_cart_v1";
export const SESSION_STORAGE_KEY = "noru_store_session_id_v1";
export const CART_ID_STORAGE_KEY = "noru_store_cart_id_v1";
export const CHECKOUT_STORAGE_KEY = "noru_store_checkout_v1";
export const EVENT_HISTORY_STORAGE_KEY = "noru_store_event_history_v1";

const MAX_EVENT_HISTORY_ITEMS = 100;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function generateRandomToken(length = 12): string {
  if (isBrowser() && typeof window.crypto?.getRandomValues === "function") {
    const bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => (byte % 36).toString(36)).join("");
  }
  return Math.random().toString(36).slice(2, 2 + length);
}

export function createStableId(prefix: "cart" | "sess" | "chk" | "evt"): string {
  if (isBrowser() && typeof window.crypto?.randomUUID === "function") {
    return `${prefix}_${window.crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${generateRandomToken(12)}`;
}

/**
 * Retrieves or creates stable cart and session IDs in localStorage.
 * Only invoke from client effects or event handlers to preserve SSR determinism.
 */
export function ensureCartSession(): CartSession {
  const now = new Date().toISOString();

  if (!isBrowser()) {
    return { cartId: "", sessionId: "", createdAt: now, updatedAt: now };
  }

  try {
    let cartId = window.localStorage.getItem(CART_ID_STORAGE_KEY);
    let sessionId = window.localStorage.getItem(SESSION_STORAGE_KEY);

    if (!cartId) {
      cartId = createStableId("cart");
      window.localStorage.setItem(CART_ID_STORAGE_KEY, cartId);
    }

    if (!sessionId) {
      sessionId = createStableId("sess");
      window.localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    }

    return {
      cartId,
      sessionId,
      createdAt: now,
      updatedAt: now,
    };
  } catch {
    return {
      cartId: createStableId("cart"),
      sessionId: createStableId("sess"),
      createdAt: now,
      updatedAt: now,
    };
  }
}

export function loadPersistedCart(): PersistedCartState {
  const fallbackSession = ensureCartSession();

  if (!isBrowser()) {
    return { session: fallbackSession, items: [] };
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      const initial: PersistedCartState = {
        session: fallbackSession,
        items: [],
      };
      savePersistedCart(initial);
      return initial;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedCartState>;
    const validItems = Array.isArray(parsed.items)
      ? parsed.items.filter(isValidCartItem)
      : [];

    const session: CartSession = {
      cartId: fallbackSession.cartId,
      sessionId: fallbackSession.sessionId,
      createdAt:
        typeof parsed.session?.createdAt === "string"
          ? parsed.session.createdAt
          : fallbackSession.createdAt,
      updatedAt:
        typeof parsed.session?.updatedAt === "string"
          ? parsed.session.updatedAt
          : fallbackSession.updatedAt,
    };

    return { session, items: validItems };
  } catch {
    return { session: fallbackSession, items: [] };
  }
}

export function savePersistedCart(state: PersistedCartState): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing write failures.
  }
}

export function rotateCartId(): string {
  const nextCartId = createStableId("cart");
  if (isBrowser()) {
    try {
      window.localStorage.setItem(CART_ID_STORAGE_KEY, nextCartId);
    } catch {
      // Ignore storage write errors.
    }
  }
  return nextCartId;
}

export function loadPersistedCheckout(): CheckoutRecord | null {
  if (!isBrowser()) return null;

  try {
    const raw = window.localStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CheckoutRecord>;
    if (!isValidCheckoutRecord(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePersistedCheckout(record: CheckoutRecord): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage write errors.
  }
}

export function clearPersistedCheckout(): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.removeItem(CHECKOUT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors.
  }
}

export function loadEventHistory(): StorefrontEventRecord[] {
  if (!isBrowser()) return [];

  try {
    const raw = window.localStorage.getItem(EVENT_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidEventRecord).slice(0, MAX_EVENT_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

export function saveEventHistory(events: StorefrontEventRecord[]): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(
      EVENT_HISTORY_STORAGE_KEY,
      JSON.stringify(events.slice(0, MAX_EVENT_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage write errors.
  }
}

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === "string" &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.variantId === "string" &&
    typeof item.variantName === "string" &&
    typeof item.sku === "string" &&
    typeof item.unitPrice === "number" &&
    Number.isFinite(item.unitPrice) &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    typeof item.image === "string"
  );
}

function isValidCheckoutRecord(
  value: Partial<CheckoutRecord>
): value is CheckoutRecord {
  return (
    typeof value.checkoutId === "string" &&
    typeof value.cartId === "string" &&
    typeof value.sessionId === "string" &&
    (value.status === "in_progress" ||
      value.status === "abandoned" ||
      value.status === "completed") &&
    !!value.customer &&
    typeof value.customer === "object" &&
    !!value.customer.address &&
    Array.isArray(value.items) &&
    typeof value.subtotal === "number"
  );
}

function isValidEventRecord(value: unknown): value is StorefrontEventRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.eventId === "string" &&
    typeof record.eventType === "string" &&
    typeof record.occurredAt === "string" &&
    typeof record.cartId === "string" &&
    typeof record.sessionId === "string"
  );
}
