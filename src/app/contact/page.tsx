import { InfoCTA, InfoPage } from "@/components/info-page";

export const metadata = { title: "Contact KR Enterprises", description: "Contact the KR Enterprises team about wholesale apparel and catalogue enquiries." };

export default function ContactPage() {
  return <InfoPage eyebrow="HERE TO HELP" title={<>Let&apos;s make it<br /><em>happen.</em></>} lead="Have a question about a style, a set or getting your business set up? Send an enquiry and the wholesale team can help you with the next step.">
    <div className="info-block"><h2>Wholesale enquiries</h2><p>Use the quotation form to share your business details, preferred categories and expected order size. A business contact number, email address and WhatsApp destination must be configured before this demo is launched.</p><InfoCTA /></div>
    <div className="info-block"><h2>Business details</h2><p>Business address, hours, GST information, contact details and social profiles have intentionally not been invented. Add verified details in the business settings before publishing.</p></div>
    <p className="draft-label">DEMO STOREFRONT — Contact information has not been supplied and is not yet configured.</p>
  </InfoPage>;
}
