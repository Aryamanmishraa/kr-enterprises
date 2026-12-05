import { NextResponse } from "next/server";
import { z } from "zod";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { Product } from "@/models";

export const runtime = "nodejs";
const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  articleCode: z.string().trim().min(2).max(40),
  sku: z.string().trim().max(40).optional(),
  category: z.string().regex(/^[a-f\d]{24}$/i),
  description: z.string().trim().min(2).max(5000),
  fabric: z.string().trim().min(2).max(120),
  gsm: z.number().int().min(0).optional(),
  pricePerPiece: z.number().min(0),
  sizes: z.array(z.string().trim().min(1).max(20)).min(1).max(20),
  colours: z.array(z.string().trim().min(1).max(40)).min(1).max(40),
  piecesPerSet: z.number().int().min(1).max(10000),
  minimumOrderQuantity: z.number().int().min(1).max(10000),
  stock: z.number().int().min(0).max(1_000_000),
  images: z.array(z.object({ url: z.string().url(), publicId: z.string().optional(), alt: z.string().max(250).optional() })).max(12),
  featured: z.boolean().optional(),
  visible: z.boolean().optional(),
  isNew: z.boolean().optional(),
  seo: z.object({ title: z.string().max(70).optional(), description: z.string().max(170).optional(), canonicalUrl: z.string().url().optional() }).optional(),
});

export async function GET(request: Request) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") ?? 30)));
  const search = url.searchParams.get("q")?.trim().slice(0, 100);
  try {
    await connectToDatabase();
    const filter = search ? { $or: ["name", "articleCode", "sku", "fabric"].map((key) => ({ [key]: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } })) } : {};
    const [products, total] = await Promise.all([
      Product.find(filter).populate("category", "name slug").sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);
    return NextResponse.json({ products, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error("Could not load admin products.", error);
    return NextResponse.json({ error: "Products could not be loaded." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid product data.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  try {
    await connectToDatabase();
    const product = await Product.create(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Could not create admin product.", error);
    const duplicate = typeof error === "object" && error !== null && "code" in error && error.code === 11000;
    return NextResponse.json({ error: duplicate ? "The article code or slug is already in use." : "Product could not be saved." }, { status: duplicate ? 409 : 503 });
  }
}
