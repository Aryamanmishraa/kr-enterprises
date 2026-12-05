import { NextResponse } from "next/server";
import { z } from "zod";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { BusinessSettings } from "@/models";

export const runtime = "nodejs";
const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  whatsappNumber: z.string().trim().max(24).regex(/^\+?[0-9\s()-]{8,20}$/).optional().or(z.literal("")),
  email: z.string().trim().email().max(254).or(z.literal("")).optional(),
  phone: z.string().trim().max(24).optional(),
  address: z.string().trim().max(500).optional(),
  gstNumber: z.string().trim().max(20).optional(),
  taxRate: z.number().min(0).max(100).optional(),
  shippingPolicy: z.string().trim().max(2000).optional(),
  paymentTerms: z.string().trim().max(2000).optional(),
  confirmedTrustClaims: z.array(z.string().trim().min(2).max(120)).max(12).optional(),
  socialLinks: z.object({ instagram: z.string().url().optional().or(z.literal("")), facebook: z.string().url().optional().or(z.literal("")), youtube: z.string().url().optional().or(z.literal("")) }).optional(),
});

export async function GET() {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectToDatabase();
    const settings = await BusinessSettings.findOne({ key: "primary" }).lean();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Could not load business settings.", error);
    return NextResponse.json({ error: "Business settings could not be loaded." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid settings data.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  try {
    await connectToDatabase();
    const settings = await BusinessSettings.findOneAndUpdate({ key: "primary" }, { $set: parsed.data }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Could not save business settings.", error);
    return NextResponse.json({ error: "Business settings could not be saved." }, { status: 503 });
  }
}
