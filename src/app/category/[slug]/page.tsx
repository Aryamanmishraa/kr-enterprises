import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopCatalogue } from "@/components/shop-catalogue";
import { categories } from "@/lib/products";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((entry) => entry.slug === slug);
  if (!category) return {};
  return {
    title: `${category.name} Wholesale`,
    description: `Explore ${category.count} ${category.name.toLowerCase()} styles in the KR Enterprises demo catalogue.`,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categories.find((entry) => entry.slug === slug);
  if (!category) notFound();
  return <ShopCatalogue initialCategory={category.name} heading={`${category.name}, considered.`} />;
}
