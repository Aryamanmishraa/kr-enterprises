import { NextResponse } from "next/server";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { Enquiry } from "@/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") ?? 30)));
  const status = url.searchParams.get("status");
  const filter = status && ["pending", "quotation-sent", "confirmed", "closed"].includes(status) ? { status } : {};
  try {
    await connectToDatabase();
    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Enquiry.countDocuments(filter),
    ]);
    return NextResponse.json({ enquiries, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error("Could not load admin enquiries.", error);
    return NextResponse.json({ error: "Enquiries could not be loaded." }, { status: 503 });
  }
}
