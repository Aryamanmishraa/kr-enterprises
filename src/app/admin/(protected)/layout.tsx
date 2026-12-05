import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { isConfiguredAdmin } from "@/lib/admin-auth";
import { LayoutDashboard, LogOut, MessageSquareText, Package, Settings2 } from "lucide-react";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquareText },
  { href: "/admin/settings", label: "Business settings", icon: Settings2 },
];

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const allowed = await isConfiguredAdmin();
  if (!allowed) redirect("/admin/login");
  return <div className="admin-shell"><aside className="admin-sidebar"><Link href="/admin" className="admin-brand"><Image className="brand-logo" src="/kr-enterprises-logo.png" width={1536} height={768} alt="KR Enterprises" /><span>ADMIN</span></Link><nav>{links.map(({ href, label, icon: Icon }) => <Link href={href} key={href}><Icon size={16} />{label}</Link>)}<Link href="/admin/categories"><Package size={16} />Categories</Link></nav><form action={async () => { "use server"; await signOut({ redirectTo: "/admin/login" }); }}><button type="submit"><LogOut size={15} />Sign out</button></form></aside><div className="admin-content">{children}</div></div>;
}
