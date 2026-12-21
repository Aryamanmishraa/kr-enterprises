"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Menu, Search, ShoppingBag, Heart, X, ArrowUpRight } from "lucide-react";
import { categories, products } from "@/lib/products";
import { useShopStore } from "@/store/use-shop-store";
import { useBusinessSettings } from "@/components/business-settings-provider";

export function SiteHeader() {
  const router = useRouter();
  const business = useBusinessSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const cart = useShopStore((state) => state.cart);
  const wishlist = useShopStore((state) => state.wishlist);
  const cartCount = cart.reduce((total, item) => total + item.sets, 0);

  const suggestions = useMemo(() => {
    const term = debouncedQuery.trim().toLowerCase();
    if (term.length < 2) return [];
    return products.filter((product) =>
      [product.name, product.articleCode, product.category, product.fabric, ...product.colours]
        .filter((value): value is string => value !== null)
        .some((value) => value.toLowerCase().includes(term)),
    ).slice(0, 5);
  }, [debouncedQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem("urban-wholesale-recent-searches");
        setRecentSearches(saved ? JSON.parse(saved) as string[] : []);
      } catch (error) {
        console.error("Could not load recent product searches.", error);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const closeMenu = () => setMobileOpen(false);
  const rememberSearch = (search: string) => {
    const value = search.trim();
    if (!value) return;
    const updated = [value, ...recentSearches.filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 5);
    setRecentSearches(updated);
    try {
      localStorage.setItem("urban-wholesale-recent-searches", JSON.stringify(updated));
    } catch (error) {
      console.error("Could not save recent product search.", error);
    }
  };
  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setActiveSuggestion((current) => Math.min(current + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setActiveSuggestion((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const selected = suggestions[activeSuggestion];
      rememberSearch(query);
      setSearchOpen(false);
      router.push(selected ? `/product/${selected.slug}` : `/shop?q=${encodeURIComponent(query.trim())}`);
    } else if (event.key === "Escape") {
      setSearchOpen(false);
    }
  };

  return (
    <>
      <div className="announcement">
        <span>WHOLESALE ONLY</span>
        <span>Complete sets. Better margins. Built for your business.</span>
        <Link href="/wholesale-pricing">How ordering works <ArrowUpRight size={13} /></Link>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <button className="icon-button mobile-menu-button" aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link className="brand-logo-link" href="/" aria-label={`${business.businessName} home`}>
            <Image className="brand-logo" src="/kr-enterprises-logo.png" width={1536} height={768} alt="KR Enterprises" priority />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link href="/shop">Shop all</Link>
            <div className="nav-dropdown">
              <Link href="/shop">Categories <span className="chevron">⌄</span></Link>
              <div className="mega-menu">
                <div>
                  <p className="eyebrow">SHOP BY CATEGORY</p>
                  {categories.map((category) => <Link key={category.slug} href={`/category/${category.slug}`}>{category.name}<span>{String(category.count).padStart(2, "0")}</span></Link>)}
                </div>
                <aside>
                  <span className="eyebrow">MADE FOR RESALE</span>
                  <strong>Stock up on<br />the good stuff.</strong>
                  <Link href="/wholesale-pricing">Explore wholesale <ArrowUpRight size={14} /></Link>
                </aside>
              </div>
            </div>
            <Link href="/shop?new=true">New arrivals</Link>
            <Link href="/collections">Collections</Link>
            <Link href="/wholesale-pricing">Wholesale</Link>
            <Link href="/about">Our story</Link>
          </nav>
          <div className="header-actions">
            <button className="icon-button search-toggle" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><Search size={19} /></button>
            <Link className="icon-button wishlist-link" href="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}><Heart size={19} />{wishlist.length > 0 && <span className="count-badge">{wishlist.length}</span>}</Link>
            <Link className="icon-button cart-link" href="/cart" aria-label={`Cart, ${cartCount} sets`}><ShoppingBag size={19} />{cartCount > 0 && <span className="count-badge">{cartCount}</span>}</Link>
            <Link className="button button-dark header-enquire" href="/request-quotation">Bulk enquiry <ArrowUpRight size={15} /></Link>
          </div>
        </div>
        {searchOpen && (
          <div className="search-panel">
            <div className="search-field-wrap"><Search size={18} /><input autoFocus role="combobox" aria-autocomplete="list" value={query} onKeyDown={handleSearchKeyDown} onChange={(event) => { setQuery(event.target.value); setActiveSuggestion(0); }} placeholder="Search styles, fabrics or article codes" aria-label="Search products" aria-expanded={suggestions.length > 0} aria-controls="header-search-results" /><button className="icon-button" onClick={() => { setSearchOpen(false); setQuery(""); }} aria-label="Close search"><X size={18} /></button></div>
            {query.trim().length >= 2 && <div className="search-results" id="header-search-results" role="listbox" aria-label="Product suggestions">{suggestions.length ? suggestions.map((product, index) => <Link className={index === activeSuggestion ? "active" : ""} href={`/product/${product.slug}`} role="option" aria-selected={index === activeSuggestion} key={product.id} onClick={() => { rememberSearch(query); setSearchOpen(false); }}><span>{highlight(product.name, debouncedQuery)}<small>{product.articleCode} · {product.category}</small></span><span>₹{product.pricePerPiece}<small>/ piece</small></span></Link>) : <p>No styles found. Try a fabric or category.</p>}</div>}
            {query.trim().length < 2 && recentSearches.length > 0 && <div className="recent-searches"><span className="eyebrow">RECENT SEARCHES</span>{recentSearches.map((item) => <button key={item} onClick={() => setQuery(item)}>{item}</button>)}</div>}
            <div className="search-foot"><span>Popular: heavyweight tee, fleece, jacket</span><Link href="/shop" onClick={() => setSearchOpen(false)}>View all products <ArrowUpRight size={13} /></Link></div>
          </div>
        )}
        {mobileOpen && <div className="mobile-drawer"><Link href="/shop" onClick={closeMenu}>Shop all</Link>{categories.map((category) => <Link key={category.slug} href={`/category/${category.slug}`} onClick={closeMenu}>{category.name}<span>{category.count}</span></Link>)}<Link href="/collections" onClick={closeMenu}>Collections</Link><Link href="/wholesale-pricing" onClick={closeMenu}>Wholesale pricing</Link><Link href="/about" onClick={closeMenu}>Our story</Link><Link href="/contact" onClick={closeMenu}>Contact</Link></div>}
      </header>
    </>
  );
}

function highlight(text: string, term: string) {
  const start = text.toLowerCase().indexOf(term.trim().toLowerCase());
  if (start < 0 || !term.trim()) return text;
  const end = start + term.trim().length;
  return <>{text.slice(0, start)}<mark>{text.slice(start, end)}</mark>{text.slice(end)}</>;
}
