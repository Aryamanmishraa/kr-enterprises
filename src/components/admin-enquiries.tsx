"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDownToLine, RefreshCw } from "lucide-react";

type Enquiry = {
  _id: string;
  enquiryId: string;
  createdAt: string;
  status: "pending" | "quotation-sent" | "confirmed" | "closed";
  estimatedSubtotal: number;
  items: { name: string; articleCode: string; sets: number; totalPieces: number; subtotal: number }[];
  contact: { name: string; businessName: string; email: string; phone: string; city: string; state: string; expectedQuantity: string; requirements?: string };
};
const statuses = ["pending", "quotation-sent", "confirmed", "closed"] as const;

export function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/enquiries${filter === "all" ? "" : `?status=${filter}`}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Enquiries could not be loaded.");
      setEnquiries(result.enquiries);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Enquiries could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, [load]);

  const updateStatus = async (id: string, status: Enquiry["status"]) => {
    const response = await fetch(`/api/admin/enquiries/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? "Status could not be updated."); return; }
    setNotice(`Enquiry status changed to ${status.replace("-", " ")}.`);
    await load();
  };

  const exportCsv = () => {
    const header = ["Enquiry ID", "Date", "Status", "Name", "Business", "Phone", "Email", "City", "State", "Items", "Estimated amount"];
    const rows = enquiries.map((entry) => [entry.enquiryId, entry.createdAt, entry.status, entry.contact?.name, entry.contact?.businessName, entry.contact?.phone, entry.contact?.email, entry.contact?.city, entry.contact?.state, entry.items?.map((item) => `${item.articleCode}:${item.sets}sets`).join("; "), entry.estimatedSubtotal]);
    const csv = [header, ...rows].map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "urban-wholesale-enquiries.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <section className="admin-page"><div className="admin-heading"><div><span className="eyebrow">CUSTOMER REQUESTS</span><h1>Enquiries</h1><p>Saved enquiry records from the website.</p></div><div className="admin-toolbar"><button className="button button-outline" onClick={exportCsv} disabled={!enquiries.length}><ArrowDownToLine size={14} /> Export CSV</button><button className="icon-button" onClick={() => void load()} aria-label="Refresh enquiries"><RefreshCw size={16} /></button></div></div>
    <div className="admin-table-tools"><label className="field"><span>Filter status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All enquiries</option>{statuses.map((status) => <option value={status} key={status}>{status.replace("-", " ")}</option>)}</select></label></div>
    {notice && <p className="form-status success">{notice}</p>}{error && <p className="form-status error" role="alert">{error}</p>}
    {loading ? <p className="admin-loading">Loading enquiries…</p> : enquiries.length ? <div className="enquiry-records">{enquiries.map((entry) => <article className="enquiry-record" key={entry._id}>
      <div className="enquiry-record-head"><div><span className="eyebrow">{entry.enquiryId}</span><h2>{entry.contact?.businessName || "Business details unavailable"}</h2><p>{new Date(entry.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div><select value={entry.status} onChange={(event) => void updateStatus(entry._id, event.target.value as Enquiry["status"])} aria-label={`Update status for ${entry.enquiryId}`}>{statuses.map((status) => <option value={status} key={status}>{status.replace("-", " ")}</option>)}</select></div>
      <div className="enquiry-record-grid"><div><span>CONTACT</span><strong>{entry.contact?.name}</strong><a href={`tel:${entry.contact?.phone}`}>{entry.contact?.phone}</a><a href={`mailto:${entry.contact?.email}`}>{entry.contact?.email}</a><small>{entry.contact?.city}, {entry.contact?.state}</small></div><div><span>ORDER INTEREST</span>{entry.items?.length ? entry.items.map((item) => <p key={`${item.articleCode}-${item.name}`}><strong>{item.name}</strong><small>{item.articleCode} · {item.sets} set(s) · {item.totalPieces} pcs · ₹{new Intl.NumberFormat("en-IN").format(item.subtotal)}</small></p>) : <p>No specific product selected.</p>}<small>Expected: {entry.contact?.expectedQuantity}</small></div><div><span>ESTIMATED SUBTOTAL</span><strong>₹{new Intl.NumberFormat("en-IN").format(entry.estimatedSubtotal)}</strong><small>Before final quote, GST or freight.</small></div></div>
      {entry.contact?.requirements && <p className="enquiry-requirements"><span>NOTES</span>{entry.contact.requirements}</p>}
    </article>)}</div> : <div className="admin-empty"><h2>No enquiries found.</h2><p>Website enquiries are listed here after MongoDB is configured and the customer submits the form.</p></div>}
  </section>;
}
