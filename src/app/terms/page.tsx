import { DraftNotice, InfoPage } from "@/components/info-page";

export const metadata = { title: "Terms and conditions (draft)", robots: { index: false, follow: false } };
export default function TermsPage() {
  return <InfoPage eyebrow="THE IMPORTANT DETAILS" title={<>Terms,<br /><em>still to confirm.</em></>} lead="This page is placeholder content for business-specific terms. It must not be treated as a final offer or contract.">
    <DraftNotice>Have legal counsel adapt and approve these terms for the actual business, products and sales process before launch.</DraftNotice>
    <div className="info-block"><h2>Catalogue and quotations</h2><p>Demo product descriptions, images, prices, quantities and stock are illustrative only. A quotation should state the actual products, quantities, applicable taxes, freight, validity and payment terms.</p></div>
    <div className="info-block"><h2>Order acceptance</h2><p>Submitting an enquiry or opening WhatsApp is not an order, sale, stock reservation or payment confirmation. Orders should only be accepted through the documented business process.</p></div>
    <div className="info-block"><h2>Business-specific terms</h2><p>Add verified rules for account eligibility, cancellations, intellectual property, liability, governing law, dispute handling and contact details.</p></div>
  </InfoPage>;
}
