import type { Metadata } from "next";
import { WishlistPage } from "@/components/wishlist-page";

export const metadata: Metadata = { title: "Saved styles", robots: { index: false, follow: false } };
export default function Wishlist() { return <WishlistPage />; }
