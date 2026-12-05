"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type PublicBusinessSettings = {
  businessName: string;
  whatsappNumber: string;
  email: string;
  phone: string;
  address: string;
  taxRate: number;
  confirmedTrustClaims: string[];
  socialLinks: { instagram?: string; facebook?: string; youtube?: string };
  configured: boolean;
};

const defaults: PublicBusinessSettings = {
  businessName: "KR Enterprises",
  whatsappNumber: "",
  email: "",
  phone: "",
  address: "",
  taxRate: 0,
  confirmedTrustClaims: [],
  socialLinks: {},
  configured: false,
};
const BusinessSettingsContext = createContext<PublicBusinessSettings>(defaults);

export function BusinessSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState(defaults);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/business-settings", { cache: "no-store" });
        const result = await response.json() as Partial<PublicBusinessSettings>;
        if (active && result.businessName) {
          setSettings({ ...defaults, ...result, socialLinks: { ...defaults.socialLinks, ...result.socialLinks } });
        }
      } catch (error) {
        console.error("Could not load public business settings.", error);
      }
    };
    const refresh = () => void load();
    const timer = window.setTimeout(refresh, 0);
    window.addEventListener("business-settings-updated", refresh);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener("business-settings-updated", refresh);
    };
  }, []);

  return <BusinessSettingsContext.Provider value={settings}>{children}</BusinessSettingsContext.Provider>;
}

export function useBusinessSettings() {
  return useContext(BusinessSettingsContext);
}
