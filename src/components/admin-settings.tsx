"use client";

import { useEffect, useState } from "react";
import { Save, ShieldCheck } from "lucide-react";

type Settings = {
  businessName: string;
  whatsappNumber: string;
  email: string;
  phone: string;
  address: string;
  gstNumber: string;
  taxRate: number;
  shippingPolicy: string;
  paymentTerms: string;
  confirmedTrustClaims: string[];
  socialLinks: { instagram?: string; facebook?: string; youtube?: string };
};
const empty: Settings = { businessName: "KR Enterprises", whatsappNumber: "", email: "", phone: "", address: "", gstNumber: "", taxRate: 0, shippingPolicy: "", paymentTerms: "", confirmedTrustClaims: [], socialLinks: {} };

export function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(empty);
  const [claimsText, setClaimsText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    void fetch("/api/admin/business-settings").then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Settings could not be loaded.");
      if (result.settings) {
        setSettings({ ...empty, ...result.settings, socialLinks: { ...empty.socialLinks, ...result.settings.socialLinks } });
        setClaimsText((result.settings.confirmedTrustClaims ?? []).join("\n"));
        window.dispatchEvent(new Event("business-settings-updated"));
      }
    }).catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "Settings could not be loaded.")).finally(() => setLoading(false));
  }, []);

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => setSettings((current) => ({ ...current, [key]: value }));
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/business-settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...settings, confirmedTrustClaims: claimsText.split("\n").map((claim) => claim.trim()).filter(Boolean) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Settings could not be saved.");
      setSettings({ ...empty, ...result.settings, socialLinks: { ...empty.socialLinks, ...result.settings.socialLinks } });
      setClaimsText((result.settings.confirmedTrustClaims ?? []).join("\n"));
      setNotice("Business settings saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Settings could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <section className="admin-page"><p className="admin-loading">Loading business settings…</p></section>;
  return <section className="admin-page"><div className="admin-heading"><div><span className="eyebrow">SITE CONFIGURATION</span><h1>Business settings</h1><p>Public details and commercial defaults used by the storefront.</p></div></div>
    <p className="admin-security-note"><ShieldCheck size={16} /> These values are stored server-side. Never place private credentials or connection strings here.</p>
    {error && <p className="form-status error" role="alert">{error}</p>}{notice && <p className="form-status success">{notice}</p>}
    <form className="admin-form" onSubmit={save}><div className="admin-form-grid">
      <AdminField label="Business / brand name"><input value={settings.businessName} onChange={(event) => update("businessName", event.target.value)} required maxLength={120} /></AdminField>
      <AdminField label="WhatsApp number (international format)"><input value={settings.whatsappNumber} onChange={(event) => update("whatsappNumber", event.target.value)} placeholder="+91…" maxLength={24} /></AdminField>
      <AdminField label="Business email"><input type="email" value={settings.email} onChange={(event) => update("email", event.target.value)} /></AdminField>
      <AdminField label="Business phone"><input value={settings.phone} onChange={(event) => update("phone", event.target.value)} /></AdminField>
      <AdminField label="GST number"><input value={settings.gstNumber} onChange={(event) => update("gstNumber", event.target.value.toUpperCase())} /></AdminField>
      <AdminField label="Tax rate (%)"><input type="number" min="0" max="100" step="0.01" value={settings.taxRate} onChange={(event) => update("taxRate", Number(event.target.value))} /></AdminField>
      <AdminField label="Business address" full><textarea value={settings.address} onChange={(event) => update("address", event.target.value)} maxLength={500} /></AdminField>
      <AdminField label="Shipping policy" full><textarea value={settings.shippingPolicy} onChange={(event) => update("shippingPolicy", event.target.value)} maxLength={2000} /></AdminField>
      <AdminField label="Payment terms" full><textarea value={settings.paymentTerms} onChange={(event) => update("paymentTerms", event.target.value)} maxLength={2000} /></AdminField>
      <AdminField label="Confirmed trust claims (one per line)" full><textarea value={claimsText} onChange={(event) => setClaimsText(event.target.value)} placeholder="Only add claims verified by the business" /></AdminField>
      <AdminField label="Instagram URL"><input type="url" value={settings.socialLinks.instagram ?? ""} onChange={(event) => update("socialLinks", { ...settings.socialLinks, instagram: event.target.value })} /></AdminField>
      <AdminField label="Facebook URL"><input type="url" value={settings.socialLinks.facebook ?? ""} onChange={(event) => update("socialLinks", { ...settings.socialLinks, facebook: event.target.value })} /></AdminField>
    </div><button className="button button-dark" type="submit" disabled={saving}>{saving ? "Saving…" : "Save business settings"} <Save size={14} /></button></form>
  </section>;
}

function AdminField({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return <label className={`field ${full ? "full" : ""}`}><span>{label}</span>{children}</label>;
}
