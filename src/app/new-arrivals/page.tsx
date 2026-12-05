import type { Metadata } from "next";
import { ShopCatalogue } from "@/components/shop-catalogue";

export const metadata: Metadata = { title: "New arrivals", description: "Explore new additions to the KR Enterprises demo apparel catalogue." };
export default function NewArrivalsPage() { return <ShopCatalogue initialCategory="New Arrivals" heading="Fresh from the edit." />; }
