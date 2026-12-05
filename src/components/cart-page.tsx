"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { products } from "@/lib/products";
import { calculateCart, formatINR } from "@/lib/wholesale";
import { useShopStore } from "@/store/use-shop-store";
import { toast } from "sonner";

export function CartPage() {
  const cartItems = useShopStore((state) => state.cart);
  const setQuantity = useShopStore((state) => state.setQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);
  const clearCart = useShopStore((state) => state.clearCart);
  const cart = calculateCart(cartItems, products);

  return <section className="cart-page section-shell">
    <div className="cart-heading"><div><span className="eyebrow">YOUR WHOLESALE SELECTION</span><h1>Your <em>cart.</em></h1></div><span>{cart.setCount} {cart.setCount === 1 ? "set" : "sets"} · {cart.pieceCount} pieces</span></div>
    {cart.lines.length ? <div className="cart-layout">
      <div className="cart-lines">
        <div className="cart-table-head"><span>PRODUCT / ARTICLE</span><span>SET QTY</span><span>EST. TOTAL</span></div>
        {cart.lines.map((line) => <article className="cart-line" key={line.productId}>
          <Link className="cart-line-image" href={`/product/${line.product.slug}`}><Image src={line.product.images[0]} alt={line.product.name} fill sizes="120px" /></Link>
          <div className="cart-line-info"><Link href={`/product/${line.product.slug}`}>{line.product.name}</Link><span>{line.product.articleCode}{line.product.fabric ? ` · ${line.product.fabric}` : ""}</span><span>{line.product.piecesPerSet} pieces per set</span><span>{line.subtotal === null ? "Price on request" : `${formatINR(line.product.pricePerPiece ?? 0)} / piece`}</span></div>
          <div className="cart-quantity"><button aria-label={`Remove one set of ${line.product.name}`} onClick={() => setQuantity(line.productId, line.sets - 1)}><Minus size={13} /></button><span>{line.sets}</span><button aria-label={`Add one set of ${line.product.name}`} disabled={line.product.stock !== null && line.sets >= line.product.stock} onClick={() => { if (!setQuantity(line.productId, line.sets + 1)) toast.error("No additional sets are currently available"); }}><Plus size={13} /></button><small>{line.totalPieces} pcs</small></div>
          <div className="cart-line-total"><strong>{line.subtotal === null ? "Request price" : formatINR(line.subtotal)}</strong><span>{line.subtotal === null ? "confirmed in quote" : "indicative"}</span><button onClick={() => removeFromCart(line.productId)} aria-label={`Remove ${line.product.name}`}><Trash2 size={14} /> Remove</button></div>
        </article>)}
        <div className="cart-bottom-links"><Link href="/shop"><ArrowLeft size={15} /> Continue browsing</Link><button onClick={clearCart}>Clear cart</button></div>
      </div>
      <aside className="order-summary"><span className="eyebrow">ORDER SUMMARY</span><h2>Before we <em>confirm.</em></h2><div className="summary-row"><span>Total sets</span><strong>{cart.setCount}</strong></div><div className="summary-row"><span>Total pieces</span><strong>{cart.pieceCount}</strong></div><div className="summary-row"><span>{cart.subtotal === null ? "Pricing" : "Indicative subtotal"}</span><strong>{cart.subtotal === null ? "To be confirmed" : formatINR(cart.subtotal)}</strong></div><p className="summary-disclaimer">Final pricing, GST, stock and freight are confirmed by our team in your quotation. No payment is collected here.</p><Link className="button button-dark summary-cta" href="/request-quotation">Request a quotation <ArrowRight size={16} /></Link><a className="summary-contact" href="mailto:hello@urbanwholesale.example">Questions? Talk to our team</a></aside>
    </div> : <div className="empty-cart"><span className="empty-icon"><ShoppingBag size={24} /></span><h2>Your cart is ready for a good pick.</h2><p>Add a wholesale set to see your piece count and indicative total here.</p><Link className="button button-dark" href="/shop">Explore the catalogue <ArrowRight size={15} /></Link></div>}
  </section>;
}
