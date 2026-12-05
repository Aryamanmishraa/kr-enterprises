import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { Product } from "@/models";
import { z } from "zod";

export const runtime = "nodejs";
const updateSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().min(2).max(5000).optional(),
  pricePerPiece: z.number().min(0).optional(),
  stock: z.number().int().min(0).max(1_000_000).optional(),
  featured: z.boolean().optional(),
  visible: z.boolean().optional(),
  isNew: z.boolean().optional(),
}).strict();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !Object.keys(parsed.data ?? {}).length) return NextResponse.json({ error: "Invalid product update." }, { status: 400 });
  try {
    await connectToDatabase();
    const product = await Product.findByIdAndUpdate(id, { $set: parsed.data }, { new: true, runValidators: true });
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ product });
  } catch (error) {
    console.error("Could not update admin product.", error);
    return NextResponse.json({ error: "Product could not be updated." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  try {
    await connectToDatabase();
    const product = await Product.findByIdAndDelete(id);
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Could not delete admin product.", error);
    return NextResponse.json({ error: "Product could not be deleted." }, { status: 503 });
  }
}
