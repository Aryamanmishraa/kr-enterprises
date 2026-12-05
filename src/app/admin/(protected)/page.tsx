import Link from "next/link";
import { AlertCircle, ArrowUpRight, Boxes, MessageSquareText, Package, Users } from "lucide-react";
import { connectToDatabase } from "@/lib/db";
import { BusinessSettings, Category, Customer, Enquiry, Order, Product } from "@/models";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let stats: { products: number; categories: number; customers: number; enquiries: number; pending: number; orders: number; revenue: number } | null = null;
  let connectionError = "";
  try {
    await connectToDatabase();
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const [productCount, categoryCount, customerCount, enquiryCount, pendingCount, orderCount, revenueRows] = await Promise.all([
      Product.countDocuments({}),
      Category.countDocuments({}),
      Customer.countDocuments({}),
      Enquiry.countDocuments({}),
      Enquiry.countDocuments({ status: "pending" }),
      Order.countDocuments({}),
      Order.aggregate([{ $match: { status: { $in: ["confirmed", "processing", "dispatched", "delivered"] }, createdAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: "$subtotal" } } }]),
    ]);
    stats = { products: productCount, categories: categoryCount, customers: customerCount, enquiries: enquiryCount, pending: pendingCount, orders: orderCount, revenue: revenueRows[0]?.total ?? 0 };
  } catch (error) {
    console.error("Admin dashboard could not load database analytics.", error);
    connectionError = error instanceof Error ? error.message : "Database connection failed.";
  }
  const settings = await BusinessSettings.findOne({ key: "primary" }).lean().catch(() => null);

  return <section className="admin-dashboard">
    <div className="admin-heading"><div><span className="eyebrow">YOUR BUSINESS AT A GLANCE</span><h1>Dashboard</h1><p>Live database totals. No sample analytics.</p></div><Link className="button button-outline" href="/admin/enquiries">Review enquiries <ArrowUpRight size={14} /></Link></div>
    {connectionError && <div className="admin-alert"><AlertCircle size={17} /><span><strong>Database not connected.</strong> Configure MONGODB_URI to load real dashboard figures and manage records. {process.env.NODE_ENV !== "development" ? "See server logs for details." : connectionError}</span></div>}
    <div className="admin-dashboard-grid">
      <AdminStat label="Products" value={stats?.products} icon={<Package size={17} />} />
      <AdminStat label="Categories" value={stats?.categories} icon={<Boxes size={17} />} />
      <AdminStat label="Customers" value={stats?.customers} icon={<Users size={17} />} />
      <AdminStat label="All enquiries" value={stats?.enquiries} icon={<MessageSquareText size={17} />} />
      <AdminStat label="Pending enquiries" value={stats?.pending} icon={<MessageSquareText size={17} />} />
      <AdminStat label="Orders" value={stats?.orders} icon={<Package size={17} />} />
      <AdminStat label="Confirmed revenue this month" value={stats ? `₹${new Intl.NumberFormat("en-IN").format(stats.revenue)}` : undefined} icon={<span>₹</span>} />
      <AdminStat label="Setup status" value={settings ? "Configured" : "Needs setup"} icon={<SettingsIcon />} />
    </div>
    <div className="admin-lower-grid"><article className="admin-panel"><span className="eyebrow">GET STARTED</span><h2>Bring your real catalogue in.</h2><p>Replace the sample catalogue with verified product information, categories and stock before you open wholesale ordering.</p><Link href="/admin/products">Manage products <ArrowUpRight size={14} /></Link></article><article className="admin-panel"><span className="eyebrow">BUSINESS PROFILE</span><h2>{settings?.businessName ?? "Business details not configured"}</h2><p>{settings?.address ?? "Add approved contact details, WhatsApp number, policies and any trust claims in Business settings."}</p><Link href="/admin/settings">Review settings <ArrowUpRight size={14} /></Link></article></div>
  </section>;
}

function AdminStat({ label, value, icon }: { label: string; value?: string | number; icon: React.ReactNode }) {
  return <article className="admin-stat"><span className="admin-stat-icon">{icon}</span><span>{label}</span><strong>{value ?? "—"}</strong></article>;
}
function SettingsIcon() { return <span aria-hidden="true">⚙</span>; }
