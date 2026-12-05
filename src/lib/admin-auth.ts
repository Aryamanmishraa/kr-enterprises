import { auth } from "@/auth";

export async function isConfiguredAdmin() {
  const session = await auth();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && session?.user?.email?.toLowerCase() === adminEmail);
}
