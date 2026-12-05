import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { BusinessSettings } from "@/models";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectToDatabase();
    const settings = await BusinessSettings.findOne({ key: "primary" }).select("businessName whatsappNumber email phone address taxRate confirmedTrustClaims socialLinks").lean();
    return NextResponse.json({
      businessName: settings?.businessName ?? "KR Enterprises",
      whatsappNumber: settings?.whatsappNumber ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
      email: settings?.email ?? "",
      phone: settings?.phone ?? "",
      address: settings?.address ?? "",
      taxRate: settings?.taxRate ?? 0,
      confirmedTrustClaims: settings?.confirmedTrustClaims ?? [],
      socialLinks: settings?.socialLinks ?? {},
      configured: Boolean(settings),
    });
  } catch (error) {
    console.error("Could not load public business settings.", error);
    return NextResponse.json({
      businessName: "KR Enterprises",
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
      email: "",
      phone: "",
      address: "",
      taxRate: 0,
      confirmedTrustClaims: [],
      socialLinks: {},
      configured: false,
    }, { status: 200 });
  }
}
