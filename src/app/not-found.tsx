import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return <section className="not-found"><span className="eyebrow">404 / WRONG TURN</span><p className="not-found-number">404</p><h1>This page went<br /><em>off the rack.</em></h1><p>We couldn&apos;t find what you were looking for. Try the catalogue instead.</p><div><Link className="button button-dark" href="/shop">Browse the catalogue <ArrowUpRight size={15} /></Link><Link href="/" className="not-found-home"><ArrowLeft size={14} /> Back home</Link></div></section>;
}
