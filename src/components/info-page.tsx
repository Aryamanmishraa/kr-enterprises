import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function InfoPage({ eyebrow, title, lead, children }: { eyebrow: string; title: React.ReactNode; lead: string; children?: React.ReactNode }) {
  return <section className="site-info-page"><div className="site-info-inner"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p className="site-info-lead">{lead}</p>{children}</div></section>;
}

export function DraftNotice({ children = "This is editable draft content. Have your legal and commercial policies reviewed and replace it with approved business information before launch." }: { children?: string }) {
  return <p className="draft-label">BUSINESS CONFIGURATION REQUIRED — {children}</p>;
}

export function InfoCTA({ href = "/request-quotation", children = "Request a quotation" }: { href?: string; children?: string }) {
  return <Link className="button button-dark" href={href}>{children} <ArrowUpRight size={15} /></Link>;
}
