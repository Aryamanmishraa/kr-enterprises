import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/products";

export const metadata: Metadata = { title: "Wholesale collections", description: "Explore the KR Enterprises demo apparel categories and collections." };
export default function CollectionsPage() {
  return <section className="section-shell collections-page"><div className="catalogue-breadcrumb"><Link href="/">Home</Link><span>/</span><span>Collections</span></div><div className="collections-intro"><span className="eyebrow">THE URBAN WHOLESALE EDIT</span><h1>Collections to<br /><em>come back to.</em></h1><p>Browse the demo range by category. Each style is a sample listing and must be confirmed before ordering.</p></div><div className="collections-grid">{categories.map((category, index) => <Link className="collections-tile" href={`/category/${category.slug}`} key={category.slug}><div><Image src={category.image} alt={`${category.name} collection`} fill sizes="(max-width: 700px) 100vw, 33vw" /><span className="category-shade" /></div><span className="eyebrow">0{index + 1} / {String(category.count).padStart(2, "0")} STYLES</span><strong>{category.name}</strong><ArrowUpRight size={16} /></Link>)}</div></section>;
}
