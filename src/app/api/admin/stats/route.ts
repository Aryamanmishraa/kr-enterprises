import { NextResponse } from "next/server";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { Category, Customer, Enquiry, Order, Product } from "@/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!await isConfiguredAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectToDatabase();
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const [products, categories, customers, enquiries, pendingEnquiries, orders, revenue, lowStock] = await Promise.all([
      Product.countDocuments({}),
      Category.countDocuments({}),
      Customer.countDocuments({}),
      Enquiry.countDocuments({}),
      Enquiry.countDocuments({ status: "pending" }),
      Order.countDocuments({}),
      Order.aggregate([{ $match: { status: { $in: ["confirmed", "processing", "dispatched", "delivered"] }, createdAt: { $gte: startOfMonth } } }, { $group: { _id: null, total: { $sum: "$subtotal" } } }]),
      Product.countDocuments({ stock: { $lte: 5 }, visible: true }),
    ]);
    return NextResponse.json({ products, categories, customers, enquiries, pendingEnquiries, orders, monthlyConfirmedRevenue: revenue[0]?.total ?? 0, lowStock });
  } catch (error) {
    console.error("Admin statistics request failed.", error);
    return NextResponse.json({ error: "Dashboard data could not be loaded." }, { status: 503 });
  }
}
