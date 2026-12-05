import type { Metadata } from "next";
import { Toaster } from "sonner";
import { ShopHydrator } from "@/components/shop-hydrator";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { BusinessSettingsProvider } from "@/components/business-settings-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "KR Enterprises — Apparel for the next generation of retail",
    template: "%s | KR Enterprises",
  },
  description: "Discover considered everyday apparel supplied in complete wholesale sets. Explore the KR Enterprises demo catalogue and request a tailored quotation.",
  openGraph: {
    title: "KR Enterprises",
    description: "Wholesale apparel. Thoughtfully put together.",
    url: siteUrl,
    siteName: "KR Enterprises",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "KR Enterprises",
    description: "Wholesale apparel. Thoughtfully put together.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>
        <BusinessSettingsProvider>
          <ShopHydrator />
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
          <MobileBottomNav />
        </BusinessSettingsProvider>
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
