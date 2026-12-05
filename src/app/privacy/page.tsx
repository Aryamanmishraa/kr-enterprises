import { DraftNotice, InfoPage } from "@/components/info-page";

export const metadata = { title: "Privacy policy (draft)", robots: { index: false, follow: false } };
export default function PrivacyPage() {
  return <InfoPage eyebrow="YOUR INFORMATION" title={<>Privacy,<br /><em>in plain terms.</em></>} lead="This draft explains how the demo enquiry flow is intended to work. It is not legal advice or an approved privacy notice.">
    <DraftNotice>Replace this draft with a privacy notice reviewed for the operating business, applicable Indian law and actual data processing before collecting customer data.</DraftNotice>
    <div className="info-block"><h2>Information collected</h2><p>The quotation form requests contact, business and order-interest details. When MongoDB is configured, submitted enquiry data is stored for the business to respond to the request.</p></div>
    <div className="info-block"><h2>How information is used</h2><p>Business contact information should be used only to respond to enquiries, provide quotations and administer a resulting business relationship. Do not configure production collection without a documented retention and access policy.</p></div>
    <div className="info-block"><h2>Sharing and safeguards</h2><p>The production operator must document service providers, cross-border transfers, retention periods, data-subject request handling and security practices. No payment-card information is collected by this demo.</p></div>
    <div className="info-block"><h2>Contact</h2><p>Provide a verified privacy contact address before making this page public.</p></div>
  </InfoPage>;
}
