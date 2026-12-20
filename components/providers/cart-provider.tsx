"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/types";

export interface CartItem {
  productId: string;
  name: string;
  thumbnail: string;
  sellerId: string;
  sellerName: string;
  regularPrice: number;
  discountPrice?: number | null;
  price: number;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  addProduct: (product: Product) => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  count: number;
  subtotal: number;
  discount: number;
  total: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "pixelmart_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => {
      if (prev.some((p) => p.productId === item.productId)) return prev;
      return [...prev, item];
    });
  }, []);

  const addProduct = useCallback(
    (product: Product) => {
      addItem({
        productId: product.id,
        name: product.name,
        thumbnail: product.thumbnail,
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        regularPrice: product.regularPrice,
        discountPrice: product.discountPrice ?? null,
        price: product.effectivePrice ?? product.regularPrice,
      });
    },
    [addItem]
  );

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const isInCart = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items]
  );

  const subtotal = useMemo(
    () => Math.round(items.reduce((sum, item) => sum + item.regularPrice, 0) * 100) / 100,
    [items]
  );
  const total = useMemo(
    () => Math.round(items.reduce((sum, item) => sum + item.price, 0) * 100) / 100,
    [items]
  );
  const discount = useMemo(
    () => Math.round(Math.max(0, subtotal - total) * 100) / 100,
    [subtotal, total]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      addProduct,
      addItem,
      removeItem,
      clearCart,
      isInCart,
      count: items.length,
      subtotal,
      discount,
      total,
    }),
    [items, hydrated, addProduct, addItem, removeItem, clearCart, isInCart, subtotal, discount, total]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
