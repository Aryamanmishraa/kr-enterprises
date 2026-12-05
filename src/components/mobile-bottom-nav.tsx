"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageCircle, Search, ShoppingBag, Heart } from "lucide-react";
import { useShopStore } from "@/store/use-shop-store";

export function MobileBottomNav() {
  const pathname = usePathname();
  const cartCount = useShopStore((state) => state.cart.reduce((total, item) => total + item.sets, 0));
  const wishlistCount = useShopStore((state) => state.wishlist.length);
  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/shop", label: "Catalogue", icon: Search },
    { href: "/wishlist", label: "Saved", icon: Heart, count: wishlistCount },
    { href: "/cart", label: "Cart", icon: ShoppingBag, count: cartCount },
    { href: "/request-quotation", label: "Enquire", icon: MessageCircle },
  ];
  return <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{items.map(({ href, label, icon: Icon, count }) => <Link className={pathname === href ? "active" : ""} href={href} key={href}><Icon size={18} strokeWidth={1.7} />{count ? <span className="nav-badge">{count}</span> : null}<span>{label}</span></Link>)}</nav>;
}
