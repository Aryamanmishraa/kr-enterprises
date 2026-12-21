import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { BusinessSettings } from "@/models";

export const runtime = "nodejs";
const defaultBusinessEmail = process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "ravimishraofficially@gmail.com";
const defaultBusinessPhone = process.env.NEXT_PUBLIC_BUSINESS_PHONE ?? "+919142493455";
const defaultBusinessAddress = process.env.NEXT_PUBLIC_BUSINESS_ADDRESS ?? "Dumraon, Buxar, Bihar";

export async function GET() {
  try {
    await connectToDatabase();
    const settings = await BusinessSettings.findOne({ key: "primary" }).select("businessName whatsappNumber email phone address taxRate confirmedTrustClaims socialLinks").lean();
    return NextResponse.json({
      businessName: settings?.businessName ?? "KR Enterprises",
      whatsappNumber: settings?.whatsappNumber ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
      email: settings?.email || defaultBusinessEmail,
      phone: settings?.phone || defaultBusinessPhone,
      address: settings?.address || defaultBusinessAddress,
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
      email: defaultBusinessEmail,
      phone: defaultBusinessPhone,
      address: defaultBusinessAddress,
      taxRate: 0,
      confirmedTrustClaims: [],
      socialLinks: {},
      configured: false,
    }, { status: 200 });
  }
}
