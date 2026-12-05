"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDownToLine, Copy, PackagePlus, RefreshCw, Trash2 } from "lucide-react";

type Category = { _id: string; name: string };
type ProductRow = {
  _id: string;
  name: string;
  slug: string;
  articleCode: string;
  sku?: string;
  category: Category | string;
  description: string;
  fabric: string;
  gsm?: number;
  pricePerPiece: number;
  sizes: string[];
  colours: string[];
  piecesPerSet: number;
  minimumOrderQuantity: number;
  stock: number;
  images: { url: string; publicId?: string; alt?: string }[];
  featured?: boolean;
  visible?: boolean;
  isNew?: boolean;
  seo?: { title?: string; description?: string };
};
type AdminCategory = { _id: string; name: string; slug: string };

export function AdminProducts() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productResponse, categoryResponse] = await Promise.all([fetch(`/api/admin/products?q=${encodeURIComponent(query)}`), fetch("/api/admin/categories")]);
      const productResult = await productResponse.json();
      const categoryResult = await categoryResponse.json();
      if (!productResponse.ok) throw new Error(productResult.error ?? "Products could not be loaded.");
      if (!categoryResponse.ok) throw new Error(categoryResult.error ?? "Categories could not be loaded.");
      setProducts(productResult.products);
      setCategories(categoryResult.categories);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Products could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, [load]);

  const updateProduct = async (product: ProductRow, patch: Partial<ProductRow>) => {
    setNotice("");
    const response = await fetch(`/api/admin/products/${product._id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? "Product could not be updated."); return; }
    setNotice(`${product.articleCode} updated.`);
    await load();
  };

  const deleteProduct = async (product: ProductRow) => {
    if (!window.confirm(`Permanently delete ${product.name} (${product.articleCode})?`)) return;
    const response = await fetch(`/api/admin/products/${product._id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? "Product could not be deleted."); return; }
    setNotice(`${product.articleCode} deleted.`);
    await load();
  };

  const duplicateProduct = async (product: ProductRow) => {
    const baseSlug = `${product.slug}-copy`;
    const baseCode = `${product.articleCode}-C`;
    const categoryId = typeof product.category === "string" ? product.category : product.category._id;
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...product, name: `${product.name} (copy)`, slug: `${baseSlug}-${Date.now().toString(36)}`, articleCode: `${baseCode}-${Date.now().toString(36).slice(-4)}`, sku: undefined, category: categoryId, featured: false, visible: false }),
    });
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? "Product could not be duplicated."); return; }
    setNotice("Draft copy created. Review its article code and details before publishing.");
    await load();
  };

  const exportCsv = () => {
    const columns = ["name", "articleCode", "slug", "pricePerPiece", "fabric", "piecesPerSet", "minimumOrderQuantity", "stock", "visible"];
    const lines = [columns.join(","), ...products.map((product) => columns.map((key) => JSON.stringify(String(product[key as keyof ProductRow] ?? ""))).join(","))];
    const file = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "urban-wholesale-products.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <section className="admin-page"><div className="admin-heading"><div><span className="eyebrow">CATALOGUE MANAGEMENT</span><h1>Products</h1><p>{products.length} database records loaded</p></div><div className="admin-toolbar"><button className="button button-outline" onClick={exportCsv} disabled={!products.length}><ArrowDownToLine size={14} /> Export CSV</button><button className="button button-dark" onClick={() => document.getElementById("new-product-form")?.scrollIntoView({ behavior: "smooth" })}><PackagePlus size={14} /> Add product</button></div></div>
    <div className="admin-table-tools"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, article, SKU or fabric" aria-label="Search products" /><button className="icon-button" onClick={() => void load()} aria-label="Refresh products"><RefreshCw size={16} /></button></div>
    {notice && <p className="form-status success">{notice}</p>}{error && <p className="form-status error" role="alert">{error}</p>}
    {loading ? <p className="admin-loading">Loading products…</p> : products.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ARTICLE</th><th>CATEGORY</th><th>PRICE / PC</th><th>STOCK (SETS)</th><th>VISIBLE</th><th>ACTIONS</th></tr></thead><tbody>{products.map((product) => <ProductAdminRow key={product._id} product={product} onSave={updateProduct} onDelete={deleteProduct} onDuplicate={duplicateProduct} />)}</tbody></table></div> : <div className="admin-empty"><h2>No database products yet.</h2><p>Add categories first, then create the first product. Sample products in the storefront are marked as demo and are not automatically inserted into the database.</p></div>}
    <form id="new-product-form" className="admin-form" onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const name = String(data.get("name") ?? "").trim();
      const slug = String(data.get("slug") ?? "").trim();
      const imageUrl = String(data.get("image") ?? "").trim();
      const payload = {
        name, slug, articleCode: String(data.get("articleCode") ?? "").trim().toUpperCase(), category: String(data.get("category") ?? ""),
        description: String(data.get("description") ?? "").trim(), fabric: String(data.get("fabric") ?? "").trim(),
        gsm: Number(data.get("gsm") ?? 0), pricePerPiece: Number(data.get("pricePerPiece") ?? 0),
        sizes: String(data.get("sizes") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
        colours: String(data.get("colours") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
        piecesPerSet: Number(data.get("piecesPerSet") ?? 0), minimumOrderQuantity: Number(data.get("minimumOrderQuantity") ?? 0),
        stock: Number(data.get("stock") ?? 0), images: imageUrl ? [{ url: imageUrl, alt: name }] : [], featured: false, visible: false, isNew: false,
      };
      setError("");
      const response = await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? "Product could not be created."); return; }
      setNotice("Draft product created. Review the record and publish it when ready.");
      form.reset();
      await load();
    }}>
      <div><span className="eyebrow">CREATE A CATALOGUE RECORD</span><h2>New product</h2></div>
      {!categories.length && <p className="form-status error">Create at least one category before adding a product.</p>}
      <div className="admin-form-grid">
        <AdminField label="Product name"><input name="name" required maxLength={160} /></AdminField>
        <AdminField label="URL slug"><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></AdminField>
        <AdminField label="Article code"><input name="articleCode" required maxLength={40} /></AdminField>
        <AdminField label="Category"><select name="category" required defaultValue=""><option value="" disabled>Select category</option>{categories.map((category) => <option value={category._id} key={category._id}>{category.name}</option>)}</select></AdminField>
        <AdminField label="Fabric"><input name="fabric" required /></AdminField>
        <AdminField label="GSM"><input name="gsm" type="number" min="0" defaultValue="0" /></AdminField>
        <AdminField label="Price per piece (₹)"><input name="pricePerPiece" type="number" min="0" step="1" required /></AdminField>
        <AdminField label="Pieces per set"><input name="piecesPerSet" type="number" min="1" required /></AdminField>
        <AdminField label="MOQ (pieces)"><input name="minimumOrderQuantity" type="number" min="1" required /></AdminField>
        <AdminField label="Stock (sets)"><input name="stock" type="number" min="0" defaultValue="0" required /></AdminField>
        <AdminField label="Sizes (comma separated)"><input name="sizes" placeholder="M, L, XL, XXL" required /></AdminField>
        <AdminField label="Colours (comma separated)"><input name="colours" placeholder="Black, Navy, Ecru" required /></AdminField>
        <AdminField label="Image URL (optional)"><input name="image" type="url" /></AdminField>
        <AdminField label="Description" full><textarea name="description" required maxLength={5000} /></AdminField>
      </div>
      <button className="button button-dark" type="submit" disabled={!categories.length}>Save as hidden draft <PackagePlus size={14} /></button>
      <p className="form-note">New products start hidden. The image URL must be a publicly accessible, licensed image or a Cloudinary URL.</p>
    </form>
  </section>;
}

function ProductAdminRow({ product, onSave, onDelete, onDuplicate }: { product: ProductRow; onSave: (product: ProductRow, patch: Partial<ProductRow>) => Promise<void>; onDelete: (product: ProductRow) => Promise<void>; onDuplicate: (product: ProductRow) => Promise<void> }) {
  const [price, setPrice] = useState(String(product.pricePerPiece));
  const [stock, setStock] = useState(String(product.stock));
  const category = typeof product.category === "string" ? product.category : product.category?.name ?? "—";
  return <tr>
    <td><strong>{product.name}</strong><small>{product.articleCode} · {product.fabric}</small></td>
    <td>{category}</td>
    <td><input className="table-input" type="number" min="0" value={price} onChange={(event) => setPrice(event.target.value)} aria-label={`${product.name} price`} /></td>
    <td><input className="table-input narrow" type="number" min="0" value={stock} onChange={(event) => setStock(event.target.value)} aria-label={`${product.name} stock`} /></td>
    <td><button className={`visibility-toggle ${product.visible ? "on" : ""}`} onClick={() => void onSave(product, { visible: !product.visible })}>{product.visible ? "Published" : "Hidden"}</button></td>
    <td><div className="table-actions"><button title="Save price and stock" onClick={() => void onSave(product, { pricePerPiece: Number(price), stock: Number(stock) })}>Save</button><button title="Duplicate as hidden draft" onClick={() => void onDuplicate(product)}><Copy size={14} /></button><button title="Delete product" onClick={() => void onDelete(product)}><Trash2 size={14} /></button></div></td>
  </tr>;
}

function AdminField({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return <label className={`field ${full ? "full" : ""}`}><span>{label}</span>{children}</label>;
}
