import { InfoPage, DraftNotice } from "@/components/info-page";

export const metadata = { title: "Wholesale FAQs", description: "Answers to common questions about demo wholesale sets, quotations, payment and delivery." };

const faqs = [
  ["Can I order individual pieces?", "This demo is designed around whole sets. Contact the business to confirm whether alternate pack quantities can be accommodated."],
  ["How is the set price calculated?", "Estimated total = number of sets × pieces per set × indicative price per piece. The final price and any applicable tax or freight are confirmed in a quotation."],
  ["Are the listed products in stock?", "The displayed stock information is illustrative demo data. Current availability must be confirmed directly before an order is accepted."],
  ["When do I pay?", "No payment is collected by this demo website. Payment methods and timing must be provided and confirmed by the real business."],
  ["How are orders shipped or returned?", "Shipping timelines, freight and return terms are not confirmed here. Request the current written terms before placing an order."],
];

export default function FAQPage() {
  return <InfoPage eyebrow="GOOD TO KNOW" title={<>A few things,<br /><em>answered.</em></>} lead="A little clarity goes a long way. Here are the basics of the wholesale experience.">
    <DraftNotice>These demo FAQs are general and must be replaced or approved by the business before launch.</DraftNotice>
    {faqs.map(([question, answer]) => <details className="faq-item" key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}
  </InfoPage>;
}
