import { DraftNotice, InfoPage } from "@/components/info-page";

export const metadata = { title: "Shipping policy (draft)", robots: { index: false, follow: false } };
export default function ShippingPage() {
  return <InfoPage eyebrow="DELIVERY DETAILS" title={<>Getting it<br /><em>to your door.</em></>} lead="Delivery costs and timelines depend on the final wholesale quotation and delivery destination.">
    <DraftNotice>Replace with verified shipping, packing, carrier, insurance, tracking, delivery-area and delay terms before launch.</DraftNotice>
    <div className="info-block"><h2>Before dispatch</h2><p>Confirm order contents, delivery address, packaging, freight charge and dispatch estimate with the business in writing. The demo does not book transport or provide shipment tracking.</p></div>
    <div className="info-block"><h2>Receiving your order</h2><p>Document a real process for checking cartons, reporting shortages or transit damage, and preserving packaging or delivery evidence where required.</p></div>
  </InfoPage>;
}
