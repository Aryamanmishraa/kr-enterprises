import type { Metadata } from "next";
import { ShopCatalogue } from "@/components/shop-catalogue";

export const metadata: Metadata = {
  title: "Wholesale Clothing Catalogue",
  description: "Browse the KR Enterprises demo catalogue of apparel, compare set-based wholesale pricing and request a quotation.",
};

export default function ShopPage() {
  return <ShopCatalogue />;
}
