import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { Enquiry } from "@/models";

export const runtime = "nodejs";
const statusSchema = z.object({
  status: z.enum(["pending", "quotation-sent", "confirmed", "closed"]),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid enquiry id." }, { status: 400 });
  const parsed = statusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid enquiry status." }, { status: 400 });
  try {
    await connectToDatabase();
    const enquiry = await Enquiry.findByIdAndUpdate(id, { $set: { status: parsed.data.status } }, { new: true, runValidators: true });
    if (!enquiry) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    return NextResponse.json({ enquiry });
  } catch (error) {
    console.error("Could not update enquiry status.", error);
    return NextResponse.json({ error: "Enquiry status could not be updated." }, { status: 503 });
  }
}
