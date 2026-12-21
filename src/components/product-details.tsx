"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Heart, Minus, Plus, Share2, ShieldCheck, Truck, X, ZoomIn } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { createWhatsAppUrl, isValidWhatsAppNumber } from "@/lib/wholesale";
import { useShopStore } from "@/store/use-shop-store";
import { ProductCard } from "@/components/product-card";

const colourValues: Record<string, string> = {
  beige: "#d0bd9e", black: "#202020", blue: "#4278ae", brown: "#78523b", charcoal: "#454545",
  green: "#3d6547", grey: "#969796", khaki: "#b7a982", light: "#d8d5ca", maroon: "#733d4b",
  navy: "#243653", olive: "#626c45", sage: "#a9b5a3", stone: "#cfc8ba", wine: "#69394a",
};

function swatchColour(name: string) {
  const firstColour = name.split("/")[0].trim().toLowerCase();
  return Object.entries(colourValues).find(([key]) => firstColour.includes(key))?.[1] ?? "#8b8b87";
}

export function ProductDetails({ product, related }: { product: Product; related: Product[] }) {
  const gallery = useMemo(() => Array.from(new Set([product.mainImage, ...product.colourImages.map((variant) => variant.image), ...product.detailImages])), [product]);
  const [activeImage, setActiveImage] = useState(product.mainImage);
  const [activeColour, setActiveColour] = useState(product.colours[0]);
  const [sets, setSets] = useState(1);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const addSet = useShopStore((state) => state.addSet);
  const toggleWishlist = useShopStore((state) => state.toggleWishlist);
  const isSaved = useShopStore((state) => state.wishlist.includes(product.id));
  const piecesPerSet = product.piecesPerSet;
  const hasSetQuantity = piecesPerSet !== null;
  const totalPieces = piecesPerSet === null ? null : sets * piecesPerSet;
  const totalPrice = product.priceConfirmed && product.priceUnit === "per-piece" && product.pricePerPiece !== null && totalPieces !== null
    ? totalPieces * product.pricePerPiece
    : null;
  const minimumSets = piecesPerSet !== null
    ? Math.max(1, Math.ceil((product.minimumOrderQuantity ?? piecesPerSet) / piecesPerSet))
    : 1;
  const whatsAppNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const whatsAppUrl = isValidWhatsAppNumber(whatsAppNumber)
    ? createWhatsAppUrl(`Hello, please share wholesale pricing, availability and order details for ${product.brand} ${product.name}${product.articleCode ? ` (article ${product.articleCode})` : ""}.`)
    : null;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else { await navigator.clipboard.writeText(url); toast.success("Product link copied"); }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") toast.error("Could not share this product");
    }
  };

  const selectColour = (colour: string) => {
    setActiveColour(colour);
    const variant = product.colourImages.find((entry) => entry.colour === colour);
    if (variant) setActiveImage(variant.image);
  };

  const requestButton = <Link className="button button-dark" href={`/request-quotation?product=${product.id}`}>Request an enquiry <ArrowRight size={16} /></Link>;

  return (
    <>
      <div className="product-detail-page section-shell">
        <div className="product-breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Catalogue</Link><span>/</span><Link href={`/category/${product.category.toLowerCase().replaceAll(" ", "-")}`}>{product.category}</Link><span>/</span><span>{product.articleCode}</span></div>
        <div className="product-detail-grid">
          <div className="product-gallery">
            <button type="button" className="product-gallery-main" onClick={() => setPreviewImage(activeImage)} aria-label="Open product image full screen">
              <Image className="gallery-main-image" src={activeImage} alt={`${product.brand} ${product.name} in ${activeColour}`} fill priority sizes="(max-width: 800px) 100vw, 55vw" />
              <span className="gallery-index">{String(gallery.indexOf(activeImage) + 1).padStart(2, "0")} <i>/</i> {String(gallery.length).padStart(2, "0")}</span>
              <span className="gallery-zoom"><ZoomIn size={15} /> Zoom</span>
            </button>
            <div className="product-thumbnails">{gallery.map((image, index) => <button key={image} className={activeImage === image ? "active" : ""} onClick={() => setActiveImage(image)} aria-label={`View product image ${index + 1}`}><Image src={image} alt="" fill sizes="100px" /></button>)}</div>
          </div>
          <div className="product-detail-copy">
            <div className="product-detail-topline"><span className="eyebrow">{product.brand} · {product.category}</span><button className="share-button" onClick={share}><Share2 size={15} /> Share</button></div>
            <p className="detail-article">ARTICLE / {product.articleCode ?? "PENDING"}{product.productCode ? ` · CODE / ${product.productCode}` : ""}</p>
            <h1>{product.name}</h1>
            <p className="detail-description">{product.description}</p>
            <div className="detail-price">{product.priceConfirmed && product.priceUnit === "per-piece" && product.pricePerPiece !== null ? `₹${product.pricePerPiece.toLocaleString("en-IN")}` : "Request price"}{product.priceConfirmed && product.priceUnit === "per-piece" && <span> / piece</span>}<small>Price and availability are confirmed by the wholesale team.</small></div>
            <div className="detail-separator" />
            {product.productCode && <div className="spec-line"><span>PRODUCT CODE</span><strong>{product.productCode}</strong></div>}
            <div className="spec-line"><span>AVAILABLE SIZES</span><strong>{product.sizes.join(" · ")}</strong></div>
            <div className="colour-picker"><span className="eyebrow">COLOUR OPTIONS</span><div className="colour-picker-options">{product.colours.map((colour) => <button key={colour} type="button" className={activeColour === colour ? "active" : ""} aria-pressed={activeColour === colour} onClick={() => selectColour(colour)}><i style={{ backgroundColor: swatchColour(colour) }} />{colour}</button>)}</div></div>
            {product.features.length > 0 && <div className="product-features"><span className="eyebrow">PRODUCT FEATURES</span><ul>{product.features.map((feature) => <li key={feature}><Check size={14} />{feature}</li>)}</ul></div>}
            {product.piecesPerSet !== null ? <div className="set-calculator">
              <div className="set-calc-heading"><span><span className="eyebrow">WHOLESALE SET</span><strong>Set quantity</strong></span><span className="set-piece-count">{product.piecesPerSet} pcs <small>/ set</small></span></div>
              <div className="set-size-note"><span>Pieces per set</span><span>{product.piecesPerSet} pieces</span></div>
              <div className="set-calc-bottom"><div className="quantity-stepper"><button disabled={sets <= minimumSets} onClick={() => setSets((value) => Math.max(minimumSets, value - 1))} aria-label="Remove one set"><Minus size={14} /></button><span>{sets}</span><button disabled={product.stock !== null && sets >= product.stock} onClick={() => setSets((value) => Math.min(product.stock ?? value + 1, value + 1))} aria-label="Add one set"><Plus size={14} /></button></div><div className="calculated-total"><span>{totalPieces} pieces · availability confirmed on enquiry</span><strong>{totalPrice === null ? "Request price" : `₹${totalPrice.toLocaleString("en-IN")}`}</strong></div></div>
            </div> : <div className="set-calculator"><span className="eyebrow">WHOLESALE ORDER</span><p className="order-review-note">Set quantity and availability are awaiting confirmation. Request a quote and we’ll confirm the available pack details.</p></div>}
            <div className="detail-actions">
              {hasSetQuantity
                ? <button className="button button-dark" disabled={product.stock === 0} onClick={() => { if (addSet(product.id, sets)) toast.success(`${sets} ${sets === 1 ? "set" : "sets"} added to your enquiry cart`); else toast.error("This set could not be added"); }}>Add {sets} {sets === 1 ? "set" : "sets"} to enquiry cart <ArrowRight size={16} /></button>
                : requestButton}
              <button className={`save-detail ${isSaved ? "is-saved" : ""}`} onClick={() => { toggleWishlist(product.id); toast.success(isSaved ? "Removed from your wishlist" : "Saved to your wishlist"); }} aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}><Heart size={19} fill={isSaved ? "currentColor" : "none"} /></button>
            </div>
            <div className="detail-actions detail-enquiry-actions">{whatsAppUrl ? <a className="button button-outline" href={whatsAppUrl} target="_blank" rel="noopener noreferrer">WhatsApp enquiry <ArrowUpRight size={15} /></a> : <Link className="button button-outline" href={`/request-quotation?product=${product.id}`}>Request a quotation <ArrowUpRight size={15} /></Link>}</div>
            <div className="service-points"><p><ShieldCheck size={17} /> No payment required to request a quotation</p><p><Truck size={17} /> Delivery terms confirmed with your quote</p><p><Check size={17} /> Final price and stock subject to confirmation</p></div>
          </div>
        </div>
        <div className="product-description-block"><div><span className="eyebrow">THE DETAILS</span><h2>Built to <em>move.</em></h2></div><p>{product.description} Contact the team to confirm current availability, composition, set quantities and final commercial terms before placing an order.</p></div>
        <section className="complete-catalogue">
          <div className="section-heading"><div><span className="eyebrow">SUPPLIER SOURCE IMAGE</span><h2>Complete Product <em>Catalogue.</em></h2></div><a className="underlined-link" href={product.originalCatalogueImage} download>Download original <ArrowUpRight size={15} /></a></div>
          <button type="button" className="catalogue-poster" style={{ aspectRatio: `${product.catalogueDimensions.width} / ${product.catalogueDimensions.height}` }} onClick={() => setPreviewImage(product.originalCatalogueImage)} aria-label="Open original catalogue poster full screen">
            <Image src={product.originalCatalogueImage} alt={`${product.brand} ${product.name} original catalogue poster`} fill sizes="(max-width: 700px) 100vw, 55vw" />
            <span><ZoomIn size={14} /> Full-screen view</span>
          </button>
        </section>
        {related.length > 0 && <section className="related-products"><div className="section-heading"><div><span className="eyebrow">MORE FROM {product.category.toUpperCase()}</span><h2>Keep <em>exploring.</em></h2></div><Link className="underlined-link" href={`/category/${product.category.toLowerCase().replaceAll(" ", "-")}`}>View collection <ArrowUpRight size={15} /></Link></div><div className="product-grid">{related.map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}</div></section>}
      </div>
      {previewImage && <div className="image-preview-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreviewImage(null); }}><div className="image-preview-dialog" role="dialog" aria-modal="true" aria-label={`${product.name} image preview`}><button className="image-preview-close" onClick={() => setPreviewImage(null)} aria-label="Close image preview"><X size={21} /></button><Image src={previewImage} alt={`${product.brand} ${product.name} enlarged image`} fill sizes="100vw" priority /></div></div>}
      <div className="mobile-cart-bar"><span>{hasSetQuantity ? `${sets} set · ${totalPieces} pcs` : "Wholesale enquiry"}</span><strong>{totalPrice === null ? "Request price" : `₹${totalPrice.toLocaleString("en-IN")}`}</strong>{hasSetQuantity ? <button className="button button-dark" disabled={product.stock === 0} onClick={() => { if (addSet(product.id, sets)) toast.success(`${sets} ${sets === 1 ? "set" : "sets"} added to your enquiry cart`); else toast.error("This set could not be added"); }}>Add set <Plus size={14} /></button> : <Link className="button button-dark" href={`/request-quotation?product=${product.id}`}>Enquire <ArrowRight size={14} /></Link>}</div>
      <div className="product-back-link section-shell"><Link href="/shop"><ArrowLeft size={14} /> Back to catalogue</Link></div>
    </>
  );
}
