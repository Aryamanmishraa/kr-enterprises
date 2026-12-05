import { NextResponse } from "next/server";
import { z } from "zod";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { Category } from "@/models";

export const runtime = "nodejs";
const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500).optional(),
  image: z.string().url().optional().or(z.literal("")),
  visible: z.boolean().optional(),
});

export async function GET() {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectToDatabase();
    const categories = await Category.find({}).sort({ name: 1 }).lean();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Could not load admin categories.", error);
    return NextResponse.json({ error: "Categories could not be loaded." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = categorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid category data.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  try {
    await connectToDatabase();
    const category = await Category.create(parsed.data);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Could not create category.", error);
    const duplicate = typeof error === "object" && error !== null && "code" in error && error.code === 11000;
    return NextResponse.json({ error: duplicate ? "A category with this slug already exists." : "Category could not be saved." }, { status: duplicate ? 409 : 503 });
  }
}
