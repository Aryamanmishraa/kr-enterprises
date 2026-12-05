import { InfoCTA, InfoPage } from "@/components/info-page";

export const metadata = { title: "About KR Enterprises", description: "Meet the idea behind KR Enterprises: a wholesale clothing demo designed around simple, transparent set ordering." };

export default function AboutPage() {
  return <InfoPage eyebrow="OUR POINT OF VIEW" title={<>Wholesale, with<br /><em>intention.</em></>} lead="KR Enterprises is a demo storefront exploring a clearer, more considered way to source apparel for independent retailers.">
    <div className="info-block"><h2>Built around the buyer</h2><p>Clear article details, visible pack quantities and indicative per-piece pricing help you decide what fits your shop before you enquire. Every order is still confirmed by the business before it becomes an order.</p></div>
    <div className="info-block"><h2>A demo, not a claim</h2><p>Product photography, product specifications, prices and stock figures shown here are illustrative demo data. They are not verified commercial offers from KR Enterprises.</p></div>
    <div className="info-block"><h2>Ready to make it yours?</h2><p>Connect real business details, catalogue data and approved policies through the project configuration before publishing.</p><InfoCTA href="/contact">Talk about your setup</InfoCTA></div>
  </InfoPage>;
}
