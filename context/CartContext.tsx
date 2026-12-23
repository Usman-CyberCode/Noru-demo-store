"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, CartSession } from "@/types/cart";
import type { Product, ProductVariant } from "@/types/product";
import { emitCartEvent } from "@/lib/cart-events";
import {
  loadPersistedCart,
  rotateCartId,
  savePersistedCart,
} from "@/lib/storage";

interface CartState {
  session: CartSession;
  items: CartItem[];
  isHydrated: boolean;
}

type CartAction =
  | { type: "HYDRATE"; session: CartSession; items: CartItem[] }
  | { type: "ADD_ITEM"; item: CartItem; updatedAt: string }
  | { type: "REMOVE_ITEM"; sku: string; updatedAt: string }
  | { type: "UPDATE_QUANTITY"; sku: string; quantity: number; updatedAt: string }
  | { type: "CLEAR_CART"; newCartId: string; updatedAt: string };

const INITIAL_SESSION: CartSession = {
  cartId: "",
  sessionId: "",
  createdAt: "",
  updatedAt: "",
};

const INITIAL_STATE: CartState = {
  session: INITIAL_SESSION,
  items: [],
  isHydrated: false,
};

function computeTotals(items: CartItem[]) {
  let itemCount = 0;
  let subtotal = 0;
  for (const item of items) {
    itemCount += item.quantity;
    subtotal += item.unitPrice * item.quantity;
  }
  return {
    itemCount,
    subtotal: Math.round(subtotal * 100) / 100,
  };
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return {
        session: action.session,
        items: action.items,
        isHydrated: true,
      };
    case "ADD_ITEM": {
      const existingIndex = state.items.findIndex(
        (item) => item.sku === action.item.sku
      );
      const nextItems =
        existingIndex >= 0
          ? state.items.map((item, idx) =>
              idx === existingIndex
                ? { ...item, quantity: Math.min(99, item.quantity + action.item.quantity) }
                : item
            )
          : [...state.items, { ...action.item, quantity: Math.min(99, action.item.quantity) }];

      return {
        ...state,
        items: nextItems,
        session: {
          ...state.session,
          updatedAt: action.updatedAt,
        },
      };
    }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.sku !== action.sku),
        session: {
          ...state.session,
          updatedAt: action.updatedAt,
        },
      };
    case "UPDATE_QUANTITY": {
      const nextQuantity = Math.floor(action.quantity);
      const nextItems =
        nextQuantity <= 0
          ? state.items.filter((item) => item.sku !== action.sku)
          : state.items.map((item) =>
              item.sku === action.sku
                ? { ...item, quantity: Math.min(99, nextQuantity) }
                : item
            );
      return {
        ...state,
        items: nextItems,
        session: {
          ...state.session,
          updatedAt: action.updatedAt,
        },
      };
    }
    case "CLEAR_CART":
      return {
        ...state,
        items: [],
        session: {
          ...state.session,
          cartId: action.newCartId,
          createdAt: action.updatedAt,
          updatedAt: action.updatedAt,
        },
      };
    default:
      return state;
  }
}

export interface AddToCartOptions {
  variant?: ProductVariant;
  quantity?: number;
  openDrawer?: boolean;
}

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  cartId: string;
  sessionId: string;
  updatedAt: string;
  isHydrated: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, options?: AddToCartOptions) => void;
  removeItem: (sku: string) => void;
  updateQuantity: (sku: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_STATE);
  const [isOpen, setIsOpen] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Hydrate cart and stable IDs strictly after mount for deterministic SSR.
  useEffect(() => {
    const persisted = loadPersistedCart();
    const totals = computeTotals(persisted.items);

    startTransition(() => {
      dispatch({
        type: "HYDRATE",
        session: persisted.session,
        items: persisted.items,
      });
    });

    emitCartEvent("cart_initialized", {
      cartId: persisted.session.cartId,
      sessionId: persisted.session.sessionId,
      items: persisted.items,
      subtotal: totals.subtotal,
      itemCount: totals.itemCount,
    });
  }, []);

  // Persist every cart mutation after initial hydration.
  useEffect(() => {
    if (!state.isHydrated) return;
    savePersistedCart({
      session: state.session,
      items: state.items,
    });
  }, [state.isHydrated, state.session, state.items]);

  // Sync cart across multiple tabs using the storage event.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || !event.key.startsWith("noru_store_")) return;
      const persisted = loadPersistedCart();
      startTransition(() => {
        dispatch({
          type: "HYDRATE",
          session: persisted.session,
          items: persisted.items,
        });
      });
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Lock body scroll and listen for Escape when cart drawer is open.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addItem = useCallback((product: Product, options?: AddToCartOptions) => {
    const chosenVariant = options?.variant ?? product.variants[0];
    const quantity = Math.max(1, Math.floor(options?.quantity ?? 1));
    const shouldOpen = options?.openDrawer ?? true;
    const updatedAt = new Date().toISOString();

    const newItem: CartItem = {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      variantId: chosenVariant.id,
      variantName: chosenVariant.name,
      sku: chosenVariant.sku,
      unitPrice: product.price,
      quantity,
      image: product.image,
      imageAlt: product.imageAlt,
    };

    const current = stateRef.current;
    const existing = current.items.find((item) => item.sku === newItem.sku);
    const nextItems = existing
      ? current.items.map((item) =>
          item.sku === newItem.sku
            ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
            : item
        )
      : [...current.items, newItem];
    const totals = computeTotals(nextItems);

    dispatch({ type: "ADD_ITEM", item: newItem, updatedAt });

    emitCartEvent("item_added", {
      cartId: current.session.cartId,
      sessionId: current.session.sessionId,
      items: nextItems,
      subtotal: totals.subtotal,
      itemCount: totals.itemCount,
      metadata: {
        productId: newItem.productId,
        variantId: newItem.variantId,
        sku: newItem.sku,
        quantity,
        unitPrice: newItem.unitPrice,
      },
    });

    if (shouldOpen) {
      setIsOpen(true);
    }
  }, []);

  const removeItem = useCallback((sku: string) => {
    const updatedAt = new Date().toISOString();
    const current = stateRef.current;
    const removed = current.items.find((item) => item.sku === sku);
    const nextItems = current.items.filter((item) => item.sku !== sku);
    const totals = computeTotals(nextItems);

    dispatch({ type: "REMOVE_ITEM", sku, updatedAt });

    emitCartEvent("item_removed", {
      cartId: current.session.cartId,
      sessionId: current.session.sessionId,
      items: nextItems,
      subtotal: totals.subtotal,
      itemCount: totals.itemCount,
      metadata: removed
        ? {
            productId: removed.productId,
            variantId: removed.variantId,
            sku: removed.sku,
            previousQuantity: removed.quantity,
            unitPrice: removed.unitPrice,
          }
        : { sku },
    });
  }, []);

  const updateQuantity = useCallback((sku: string, quantity: number) => {
    const updatedAt = new Date().toISOString();
    const current = stateRef.current;
    const target = current.items.find((item) => item.sku === sku);
    if (!target) return;

    const normalizedQuantity = Math.min(99, Math.floor(quantity));
    if (normalizedQuantity <= 0) {
      removeItem(sku);
      return;
    }

    const nextItems = current.items.map((item) =>
      item.sku === sku ? { ...item, quantity: normalizedQuantity } : item
    );
    const totals = computeTotals(nextItems);

    dispatch({
      type: "UPDATE_QUANTITY",
      sku,
      quantity: normalizedQuantity,
      updatedAt,
    });

    emitCartEvent("item_updated", {
      cartId: current.session.cartId,
      sessionId: current.session.sessionId,
      items: nextItems,
      subtotal: totals.subtotal,
      itemCount: totals.itemCount,
      metadata: {
        productId: target.productId,
        variantId: target.variantId,
        sku: target.sku,
        previousQuantity: target.quantity,
        quantity: normalizedQuantity,
        unitPrice: target.unitPrice,
      },
    });
  }, [removeItem]);

  const clearCart = useCallback(() => {
    const updatedAt = new Date().toISOString();
    const newCartId = rotateCartId();
    const current = stateRef.current;

    dispatch({ type: "CLEAR_CART", newCartId, updatedAt });

    emitCartEvent("cart_cleared", {
      cartId: current.session.cartId,
      sessionId: current.session.sessionId,
      items: [],
      subtotal: 0,
      itemCount: 0,
    });
  }, []);

  const totals = useMemo(() => computeTotals(state.items), [state.items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      itemCount: totals.itemCount,
      subtotal: totals.subtotal,
      cartId: state.session.cartId,
      sessionId: state.session.sessionId,
      updatedAt: state.session.updatedAt,
      isHydrated: state.isHydrated,
      isOpen,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [
      state.items,
      totals.itemCount,
      totals.subtotal,
      state.session.cartId,
      state.session.sessionId,
      state.session.updatedAt,
      state.isHydrated,
      isOpen,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
