import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { InfoPage, DraftNotice } from "@/components/info-page";
import { products } from "@/lib/products";
import { formatINR } from "@/lib/wholesale";

export const metadata = { title: "Wholesale pricing and set quantities", description: "Understand indicative demo wholesale prices, complete-set quantities and how quotation requests work." };

export default function WholesalePricingPage() {
  const rows = Array.from(new Set(products.map((product) => product.category))).map((category) => {
    const items = products.filter((product) => product.category === category);
    const prices = items.flatMap((product) => product.pricePerPiece === null ? [] : [product.pricePerPiece]);
    return {
      category,
      count: items.length,
      min: prices.length ? Math.min(...prices) : null,
      max: prices.length ? Math.max(...prices) : null,
      sets: Array.from(new Set(items.flatMap((product) => product.piecesPerSet === null ? [] : [product.piecesPerSet]))).join(" / ") || "To be confirmed",
    };
  });
  return <InfoPage eyebrow="THE WHOLESALE DETAILS" title={<>Clear from<br /><em>the start.</em></>} lead="The sample catalogue uses complete, size-balanced sets. Check the indicative maths below, then request a quote to confirm the final price, stock and delivery terms.">
    <DraftNotice>All product names, prices, GST, MOQ values and pack quantities on this page are illustrative demo values. Replace them with verified business information before launch.</DraftNotice>
    <div className="pricing-table-wrap"><table className="pricing-table"><thead><tr><th>CATEGORY</th><th>DEMO STYLES</th><th>INDICATIVE PRICE / PIECE</th><th>PIECES / SET</th></tr></thead><tbody>{rows.map((row) => <tr key={row.category}><td><strong>{row.category}</strong></td><td>{row.count}</td><td>{row.min === null ? "Request price" : `${formatINR(row.min)} – ${formatINR(row.max ?? row.min)}`}</td><td>{row.sets}</td></tr>)}</tbody></table></div>
    <div className="info-block"><h2>How set ordering works</h2><p>Each product page shows a pieces-per-set quantity and lets you select whole sets only. The estimated subtotal is calculated from pieces × the demo per-piece price. Size distribution, colour assortment, minimum quantities and stock are subject to confirmation with the business.</p></div>
    <div className="info-block"><h2>Taxes, shipping and payment</h2><p>Tax rates, transport, payment terms, lead times and return rules have not been supplied. They are not included in the estimates shown in this demo. The business must confirm these terms in writing before an order is accepted.</p></div>
    <Link className="button button-dark" href="/request-quotation">Ask for a quotation <ArrowUpRight size={15} /></Link>
  </InfoPage>;
}
