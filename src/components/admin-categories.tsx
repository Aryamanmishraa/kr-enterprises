"use client";

import { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";

type Category = { _id: string; name: string; slug: string; description?: string; visible?: boolean };

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    const response = await fetch("/api/admin/categories");
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? "Categories could not be loaded."); return; }
    setCategories(result.categories);
  };
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, []);

  return <section className="admin-page"><div className="admin-heading"><div><span className="eyebrow">CATALOGUE STRUCTURE</span><h1>Categories</h1><p>{categories.length} database records</p></div><button className="icon-button" onClick={() => void load()} aria-label="Refresh categories"><RefreshCw size={16} /></button></div>
    {error && <p className="form-status error" role="alert">{error}</p>}{notice && <p className="form-status success">{notice}</p>}
    <div className="admin-lower-grid"><form className="admin-form" onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const response = await fetch("/api/admin/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: data.get("name"), slug: data.get("slug"), description: data.get("description"), visible: true }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? "Category could not be saved."); return; }
      setError("");
      setNotice("Category created.");
      form.reset();
      await load();
    }}><span className="eyebrow">ADD TO THE CATALOGUE</span><h2>New category</h2><div className="admin-form-grid single">
      <AdminField label="Category name"><input name="name" required maxLength={80} onChange={(event) => {
        const slug = event.currentTarget.form?.elements.namedItem("slug");
        if (slug instanceof HTMLInputElement && !slug.dataset.edited) slug.value = event.currentTarget.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      }} /></AdminField>
      <AdminField label="URL slug"><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" onInput={(event) => { event.currentTarget.dataset.edited = "true"; }} /></AdminField>
      <AdminField label="Description"><textarea name="description" maxLength={500} /></AdminField>
    </div><button className="button button-dark" type="submit"><Plus size={14} /> Save category</button></form>
      <div className="admin-form"><span className="eyebrow">CURRENT CATEGORIES</span><h2>Category list</h2>{categories.length ? <div className="admin-category-list">{categories.map((category) => <div key={category._id}><span><strong>{category.name}</strong><small>/{category.slug}</small></span><i>{category.visible ? "Visible" : "Hidden"}</i></div>)}</div> : <p className="admin-empty-text">No categories have been created yet.</p>}</div></div>
  </section>;
}

function AdminField({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}
