"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Heart, Plus, X } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { useShopStore } from "@/store/use-shop-store";

const colourValues: Record<string, string> = {
  beige: "#d0bd9e",
  black: "#202020",
  blue: "#4278ae",
  brown: "#78523b",
  charcoal: "#454545",
  green: "#3d6547",
  grey: "#969796",
  khaki: "#b7a982",
  light: "#d8d5ca",
  maroon: "#733d4b",
  navy: "#243653",
  olive: "#626c45",
  sage: "#a9b5a3",
  stone: "#cfc8ba",
  wine: "#69394a",
};

function swatchColour(name: string) {
  const firstColour = name.split("/")[0].trim().toLowerCase();
  const match = Object.entries(colourValues).find(([key]) => firstColour.includes(key));
  return match?.[1] ?? "#8b8b87";
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [activeColour, setActiveColour] = useState(product.colours[0]);
  const isSaved = useShopStore((state) => state.wishlist.includes(product.id));
  const addSet = useShopStore((state) => state.addSet);
  const toggleWishlist = useShopStore((state) => state.toggleWishlist);
  const selectedImage = product.colourImages.find((variant) => variant.colour === activeColour)?.image ?? product.mainImage;
  const secondaryImage = product.colourImages.find((variant) => variant.colour !== activeColour)?.image;

  return (
    <>
      <article className="product-card" style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}>
        <div className="product-image-wrap">
          <Link href={`/product/${product.slug}`} className="product-image-link" aria-label={`View ${product.name}`}>
            <Image className="product-image" src={selectedImage} alt={`${product.brand} ${product.name} in ${activeColour}`} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />
            {secondaryImage && <Image className="product-image product-image-secondary" src={secondaryImage} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />}
          </Link>
          <div className="image-labels">{product.isNew && <span>NEW ARRIVAL</span>}{product.isFeatured && <span className="label-featured">FEATURED</span>}</div>
          {product.stock === 0 && <span className="stock-tag">SOLD OUT</span>}
          <button className={`save-product ${isSaved ? "is-saved" : ""}`} onClick={() => { toggleWishlist(product.id); toast.success(isSaved ? "Removed from your wishlist" : "Saved to your wishlist"); }} aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}><Heart size={17} fill={isSaved ? "currentColor" : "none"} /></button>
          <button className="quick-view-button" onClick={() => setQuickViewOpen(true)}>Quick view <ArrowUpRight size={13} /></button>
        </div>
        <div className="product-card-content">
          <p className="product-brand">{product.brand}</p>
          <div className="product-card-heading"><Link href={`/product/${product.slug}`}>{product.name}</Link><span className="article-code">{product.articleCode ?? "ARTICLE PENDING"}</span></div>
          {product.features.length > 0 && <p className="product-fabric">{product.features.slice(0, 2).join(" · ")}</p>}
          <div className="product-card-meta">
            <div className="swatch-row" aria-label={`Colours: ${product.colours.join(", ")}`}>
              {product.colours.slice(0, 5).map((colour) => <button key={colour} type="button" title={colour} aria-label={`Show ${colour}`} aria-pressed={activeColour === colour} className={`colour-swatch ${activeColour === colour ? "selected" : ""}`} style={{ backgroundColor: swatchColour(colour) }} onClick={() => setActiveColour(colour)} />)}
              {product.colours.length > 5 && <span>+{product.colours.length - 5}</span>}
            </div>
            <span className="size-label">{product.sizes.join(" / ")}</span>
          </div>
          <div className="product-card-bottom">
            <div><strong>{product.priceConfirmed && product.pricePerPiece !== null ? `₹${product.pricePerPiece.toLocaleString("en-IN")}` : "Request price"}</strong>{product.priceConfirmed && product.priceUnit && <span> / {product.priceUnit === "per-piece" ? "piece" : "set"}</span>}<small>{product.piecesPerSet ? `${product.piecesPerSet}-piece set` : "Wholesale details on enquiry"}</small></div>
            {product.piecesPerSet ? <button className="add-set-button" disabled={product.stock === 0} onClick={() => { if (addSet(product.id)) toast.success("1 set added to your enquiry cart"); else toast.error("This set could not be added"); }} aria-label={`Add a set of ${product.name} to cart`}><Plus size={19} /></button> : <Link className="request-price-button" href={`/request-quotation?product=${product.id}`}>Enquire <ArrowUpRight size={14} /></Link>}
          </div>
        </div>
      </article>
      {quickViewOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setQuickViewOpen(false); }}><section className="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby={`quick-${product.id}`}><button className="modal-close icon-button" onClick={() => setQuickViewOpen(false)} aria-label="Close quick view"><X size={19} /></button>      <div className="quick-view-image"><Image src={selectedImage} alt={`${product.brand} ${product.name} in ${activeColour}`} fill sizes="(max-width: 720px) 100vw, 50vw" /></div><div className="quick-view-details"><p className="eyebrow">{product.brand} · {product.category}</p><h2 id={`quick-${product.id}`}>{product.name}</h2><p className="article-code">ARTICLE / {product.articleCode ?? "PENDING"}{product.productCode ? ` · CODE / ${product.productCode}` : ""}</p><p>{product.description}</p><div className="quick-price">Request price</div><div className="quick-meta"><span>SIZES</span><strong>{product.sizes.join(" · ")}</strong><span>COLOURS</span><strong>{product.colours.join(" · ")}</strong></div><div className="quick-actions"><Link className="button button-dark" href={`/request-quotation?product=${product.id}`} onClick={() => setQuickViewOpen(false)}>Request enquiry <ArrowUpRight size={15} /></Link><Link className="button button-outline" href={`/product/${product.slug}`} onClick={() => setQuickViewOpen(false)}>View details <ArrowUpRight size={15} /></Link></div></div></section></div>}
    </>
  );
}
