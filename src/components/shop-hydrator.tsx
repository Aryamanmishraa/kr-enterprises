"use client";

import { useEffect } from "react";
import { useShopStore } from "@/store/use-shop-store";

export function ShopHydrator() {
  useEffect(() => {
    void useShopStore.persist.rehydrate();
  }, []);

  return null;
}
