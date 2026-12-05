import type { Metadata } from "next";
import { CartPage } from "@/components/cart-page";

export const metadata: Metadata = { title: "Your wholesale cart", robots: { index: false, follow: false } };

export default function Cart() {
  return <CartPage />;
}
