// src/components/app/CartContext.tsx
"use client";

import { createContext, useContext, useState, useCallback, useMemo } from "react";
import type { Product } from "@/lib/types";

export interface CartLine {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  storeId: string | null;
  storeName: string | null;
  add: (product: Product) => void;
  remove: (productId: string) => void;
  increment: (productId: string) => void;
  decrement: (productId: string) => void;
  clear: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const storeId = lines.length > 0 ? lines[0].product.storeId : null;
  const storeName = null; // resolved by the view layer if needed

  const add = useCallback((product: Product) => {
    setLines((prev) => {
      // Enforce "one store per order" client-side too — server re-checks.
      if (prev.length > 0 && prev[0].product.storeId !== product.storeId) {
        // Replace the cart with the new store's product.
        return [{ product, quantity: 1 }];
      }
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        return prev.map((l) =>
          l.product.id === product.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setLines((prev) => prev.filter((l) => l.product.id !== productId));
  }, []);

  const increment = useCallback((productId: string) => {
    setLines((prev) =>
      prev.map((l) =>
        l.product.id === productId ? { ...l, quantity: l.quantity + 1 } : l
      )
    );
  }, []);

  const decrement = useCallback((productId: string) => {
    setLines((prev) =>
      prev
        .map((l) =>
          l.product.id === productId ? { ...l, quantity: l.quantity - 1 } : l
        )
        .filter((l) => l.quantity > 0)
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const totalItems = useMemo(
    () => lines.reduce((s, l) => s + l.quantity, 0),
    [lines]
  );
  const totalPrice = useMemo(
    () => lines.reduce((s, l) => s + l.quantity * l.product.price, 0),
    [lines]
  );

  const value: CartContextValue = {
    lines,
    storeId,
    storeName,
    add,
    remove,
    increment,
    decrement,
    clear,
    totalItems,
    totalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
