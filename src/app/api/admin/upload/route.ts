import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
const maxBytes = 5 * 1024 * 1024;

function isAllowedImage(bytes: Uint8Array) {
  const png = bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value);
  const jpeg = bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const webp = bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  return png || jpeg || webp;
}

export async function POST(request: Request) {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rate = checkRateLimit("admin-cloudinary-upload", 10);
  if (!rate.allowed) return NextResponse.json({ error: "Upload limit reached. Try again shortly." }, { status: 429 });
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return NextResponse.json({ error: "Cloudinary is not configured on the server." }, { status: 503 });

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Select an image file to upload." }, { status: 400 });
  if (file.size < 1 || file.size > maxBytes) return NextResponse.json({ error: "Image must be smaller than 5 MB." }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isAllowedImage(bytes)) return NextResponse.json({ error: "Only valid JPEG, PNG or WebP images are allowed." }, { status: 415 });

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  try {
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: "urban-wholesale/products", resource_type: "image", allowed_formats: ["jpg", "jpeg", "png", "webp"], transformation: [{ quality: "auto", fetch_format: "auto" }] },
        (error, uploaded) => {
          if (error || !uploaded) reject(error ?? new Error("Cloudinary returned no image."));
          else resolve({ secure_url: uploaded.secure_url, public_id: uploaded.public_id });
        },
      ).end(Buffer.from(bytes));
    });
    return NextResponse.json({ url: result.secure_url, publicId: result.public_id }, { status: 201 });
  } catch (error) {
    console.error("Cloudinary upload failed.", error);
    return NextResponse.json({ error: "Image upload failed. Check Cloudinary configuration and try again." }, { status: 502 });
  }
}
