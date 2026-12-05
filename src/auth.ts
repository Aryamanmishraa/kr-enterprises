import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { checkRateLimit } from "@/lib/rate-limit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        const rate = checkRateLimit(`admin-login:${forwardedFor}`, 5);
        if (!rate.allowed) return null;
        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const passwordHash = process.env.ADMIN_PASSWORD_HASH;
        if (!adminEmail || !passwordHash || !credentials.email || !credentials.password) return null;

        const submittedEmail = String(credentials.email).trim().toLowerCase();
        const password = String(credentials.password);
        if (Buffer.byteLength(password, "utf8") < 12 || Buffer.byteLength(password, "utf8") > 72) return null;
        if (!/^\$2[aby]\$(0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{53}$/.test(passwordHash)) {
          console.error("ADMIN_PASSWORD_HASH must be a valid bcrypt hash.");
          return null;
        }
        const matches = await bcrypt.compare(password, passwordHash);
        if (submittedEmail !== adminEmail || !matches) return null;
        return { id: adminEmail, name: "KR Enterprises Admin", email: adminEmail };
      },
    }),
  ],
});
