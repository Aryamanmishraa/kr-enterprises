import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/enquiry-form";

export const metadata: Metadata = { title: "Request a wholesale quotation", description: "Tell KR Enterprises what your business needs and request a wholesale quotation.", robots: { index: false, follow: false } };

export default function RequestQuotationPage() {
  return <section className="site-info-page"><div className="site-info-inner"><span className="eyebrow">LET&apos;S TALK WHOLESALE</span><h1>Tell us what<br />you <em>have in mind.</em></h1><p className="site-info-lead">Share a few details about your business and the styles you are considering. Our team will follow up to confirm availability and prepare an indicative quotation.</p><div className="draft-label">DEMO STOREFRONT — Enquiries are stored in MongoDB when configured. Product pricing and availability must be confirmed by the business.</div><Suspense fallback={<div className="form-shell">Loading your enquiry form…</div>}><EnquiryForm /></Suspense></div></section>;
}
