"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { useShopStore } from "@/store/use-shop-store";

export function WishlistPage() {
  const wishlist = useShopStore((state) => state.wishlist);
  const saved = products.filter((product) => wishlist.includes(product.id));
  return <section className="wishlist-page section-shell">
    <div className="cart-heading"><div><span className="eyebrow">YOUR SHORTLIST</span><h1>Saved <em>styles.</em></h1></div><span>{saved.length} {saved.length === 1 ? "style" : "styles"}</span></div>
    {saved.length ? <div className="product-grid">{saved.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="empty-cart"><span className="empty-icon"><Heart size={24} /></span><h2>A good find is worth saving.</h2><p>Tap the heart on any style to keep it close while you browse.</p><Link className="button button-dark" href="/shop">Browse the collection <ArrowRight size={15} /></Link></div>}
  </section>;
}
