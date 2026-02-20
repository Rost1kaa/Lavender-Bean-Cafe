"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CART_STORAGE_KEY,
  addCartItem,
  getCartSummary,
  removeCartItem,
  type CartLineItem,
  updateCartItemQty,
} from "@/lib/cartStore";

export type CartItem = CartLineItem;

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, quantity: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({children}: {children: ReactNode}) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as CartItem[];
      if (Array.isArray(parsed)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(parsed);
      }
    } catch {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const summary = getCartSummary(items);

    return {
      items,
      itemCount: summary.itemCount,
      subtotal: summary.subtotal,
      deliveryFee: summary.deliveryFee,
      total: summary.total,
      addItem: (item, quantity = 1) => setItems((prev) => addCartItem(prev, item, quantity)),
      removeItem: (productId) => {
        setItems((prev) => removeCartItem(prev, productId));
      },
      updateQty: (productId, quantity) => {
        setItems((prev) => updateCartItemQty(prev, productId, quantity));
      },
      setQuantity: (productId, quantity) => {
        setItems((prev) => updateCartItemQty(prev, productId, quantity));
      },
      clear: () => setItems([]),
      clearCart: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
