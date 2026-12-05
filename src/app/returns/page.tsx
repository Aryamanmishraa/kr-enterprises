import { DraftNotice, InfoPage } from "@/components/info-page";

export const metadata = { title: "Returns policy (draft)", robots: { index: false, follow: false } };
export default function ReturnsPage() {
  return <InfoPage eyebrow="AFTER YOUR ORDER" title={<>A fair way<br /><em>forward.</em></>} lead="Wholesale return and exchange conditions can depend on the product and order. Confirm the current written policy before payment.">
    <DraftNotice>Returns, defects, cancellations and refund terms are business-specific legal terms and require approval before use.</DraftNotice>
    <div className="info-block"><h2>Document issues promptly</h2><p>Ask the business how and when to report shortages, incorrect articles, transit damage or manufacturing defects. Keep the invoice and delivery records available.</p></div>
    <div className="info-block"><h2>Confirm terms before purchase</h2><p>This website demo does not promise a return, exchange or refund. Obtain the applicable terms in writing as part of your quotation or order confirmation.</p></div>
  </InfoPage>;
}
