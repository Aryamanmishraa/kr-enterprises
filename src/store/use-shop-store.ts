"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem } from "@/types";
import { getProductById } from "@/lib/products";

type ShopState = {
  cart: CartItem[];
  wishlist: string[];
  addSet: (productId: string, sets?: number) => boolean;
  setQuantity: (productId: string, sets: number) => boolean;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
};

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      cart: [],
      wishlist: [],
      addSet: (productId, sets = 1) => {
        const product = getProductById(productId);
        if (!product || !Number.isInteger(sets) || sets < 1) return false;
        if (!product.piecesPerSet) return false;
        const minimumSets = Math.ceil((product.minimumOrderQuantity ?? product.piecesPerSet) / product.piecesPerSet);
        let added = false;
        set((state) => {
        const existing = state.cart.find((item) => item.productId === productId);
        const nextQuantity = (existing?.sets ?? 0) + sets;
        if (nextQuantity < minimumSets || (product.stock !== null && nextQuantity > product.stock)) return state;
        added = true;
        return {
          cart: existing
            ? state.cart.map((item) => item.productId === productId ? { ...item, sets: nextQuantity } : item)
            : [...state.cart, { productId, sets: nextQuantity }],
        };
        });
        return added;
      },
      setQuantity: (productId, sets) => {
        const product = getProductById(productId);
        if (!product || !product.piecesPerSet || !Number.isInteger(sets) || (product.stock !== null && sets > product.stock)) return false;
        const minimumSets = Math.ceil((product.minimumOrderQuantity ?? product.piecesPerSet) / product.piecesPerSet);
        let updated = false;
        set((state) => {
          if (sets < minimumSets) {
            updated = state.cart.some((item) => item.productId === productId);
            return { cart: state.cart.filter((item) => item.productId !== productId) };
          }
          updated = state.cart.some((item) => item.productId === productId);
          return {
            cart: state.cart.map((item) => item.productId === productId ? { ...item, sets } : item),
          };
        });
        return updated;
      },
      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter((item) => item.productId !== productId),
      })),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (productId) => set((state) => ({
        wishlist: state.wishlist.includes(productId)
          ? state.wishlist.filter((id) => id !== productId)
          : [...state.wishlist, productId],
      })),
      removeFromWishlist: (productId) => set((state) => ({
        wishlist: state.wishlist.filter((id) => id !== productId),
      })),
    }),
    {
      name: "urban-wholesale-shop",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ cart: state.cart, wishlist: state.wishlist }),
    },
  ),
);
