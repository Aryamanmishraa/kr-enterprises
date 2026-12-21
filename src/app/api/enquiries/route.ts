import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { BusinessSettings, Customer, Enquiry } from "@/models";
import { calculateCart, isValidSetQuantity } from "@/lib/wholesale";
import { products } from "@/lib/products";

export const runtime = "nodejs";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  businessName: z.string().trim().min(2).max(160),
  phone: z.string().trim().regex(/^\+?[0-9\s()-]{8,20}$/),
  email: z.string().trim().email().max(254),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  buyerType: z.string().trim().min(2).max(80),
  gstNumber: z.string().trim().max(20).optional().default(""),
  categories: z.array(z.string().trim().max(80)).max(12),
  expectedQuantity: z.string().trim().min(1).max(80),
  requirements: z.string().trim().max(1500).optional().default(""),
  items: z.array(z.object({
    productId: z.string().min(1).max(32),
    sets: z.number().int().min(1).max(1000),
  })).max(40),
});

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rate = checkRateLimit(`enquiry:${forwardedFor}`, 5);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many enquiry attempts. Please try again shortly." }, {
      status: 429,
      headers: { "Retry-After": String(rate.retryAfterSeconds) },
    });
  }

  const parsed = enquirySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the enquiry details and try again.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const selectedItems = parsed.data.items.map((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product || (product.stock !== null && product.stock < 1) || !isValidSetQuantity(product, item.sets)) return null;
    return { productId: product.id, sets: item.sets, product };
  });
  if (selectedItems.some((item) => item === null)) {
    return NextResponse.json({ error: "One or more selected products could not be found. Refresh the catalogue and try again." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const details = parsed.data;
    const customer = await Customer.findOneAndUpdate(
      { phone: details.phone },
      { $set: {
        name: details.name,
        businessName: details.businessName,
        email: details.email,
        phone: details.phone,
        city: details.city,
        state: details.state,
        buyerType: details.buyerType,
        gstNumber: details.gstNumber,
      } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    const cart = calculateCart(
      selectedItems.filter((item): item is NonNullable<typeof item> => item !== null).map((item) => ({ productId: item.productId, sets: item.sets })),
      products,
    );
    const enquiryId = `ENQ-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const enquiry = await Enquiry.create({
      enquiryId,
      customer: customer._id,
      contact: details,
      items: cart.lines.map((line) => ({
        productId: line.product.id,
        name: line.product.name,
        articleCode: line.product.articleCode,
        sets: line.sets,
        piecesPerSet: line.product.piecesPerSet,
        totalPieces: line.totalPieces,
        pricePerPiece: line.product.pricePerPiece,
        subtotal: line.subtotal,
      })),
      estimatedSubtotal: cart.subtotal,
      status: "pending",
      source: "website",
    });
    let whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
    try {
      const business = await BusinessSettings.findOne({ key: "primary" }).select("whatsappNumber").lean();
      whatsappNumber = business?.whatsappNumber ?? whatsappNumber;
    } catch (error) {
      console.error("Enquiry saved, but WhatsApp settings could not be loaded.", error);
    }
    return NextResponse.json({
      enquiryId,
      status: enquiry.status,
      whatsappNumber,
    }, { status: 201 });
  } catch (error) {
    console.error("Enquiry could not be saved.", error);
    const message = error instanceof Error && error.message.includes("MONGODB_URI")
      ? "Enquiry saving is not configured yet. Please contact the business directly."
      : "We could not save your enquiry just now. Please try again in a moment.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
