import type { MetadataRoute } from "next";
import { categories, products } from "@/lib/products";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/shop", "/wholesale-pricing", "/about", "/contact", "/faq", "/shipping", "/returns"];
  return [
    ...staticPaths.map((path) => ({ url: new URL(path, baseUrl).toString(), lastModified: new Date(), changeFrequency: "weekly" as const, priority: path ? 0.7 : 1 })),
    ...categories.map((category) => ({ url: new URL(`/category/${category.slug}`, baseUrl).toString(), lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((product) => ({ url: new URL(`/product/${product.slug}`, baseUrl).toString(), lastModified: new Date(), changeFrequency: "weekly" as const, priority: product.isFeatured ? 0.8 : 0.6 })),
  ];
}
