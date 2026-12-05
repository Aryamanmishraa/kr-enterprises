"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownUp, ArrowUpRight, ChevronDown, Filter, LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { categories, products } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { filterCatalogue, type CatalogueFilters } from "@/lib/catalogue";

type Filters = CatalogueFilters;
const defaultFilters: Filters = { category: "All styles", fabric: "All fabrics", size: "All sizes", colour: "All colours", maxPrice: 1000, newOnly: false, availableOnly: false, sleeve: "Any sleeve", moq: "Any MOQ", query: "", sort: "featured" };
const currency = new Intl.NumberFormat("en-IN");

export function ShopCatalogue({ initialCategory = "All styles", heading = "The wholesale edit." }: { initialCategory?: string; heading?: string }) {
  const [filters, setFilters] = useState<Filters>({ ...defaultFilters, category: initialCategory });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [visible, setVisible] = useState(12);
  const firstUrlSync = useRef(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      setFilters((current) => ({
        ...current,
        category: initialCategory !== "All styles" ? initialCategory : (params.get("category") ?? current.category),
        fabric: params.get("fabric") ?? current.fabric,
        size: params.get("size") ?? current.size,
        colour: params.get("colour") ?? current.colour,
        maxPrice: parseMaxPrice(params.get("maxPrice"), current.maxPrice),
        newOnly: params.get("new") === "true",
        availableOnly: params.get("available") === "true",
        sleeve: params.get("sleeve") ?? current.sleeve,
        moq: params.get("moq") ?? current.moq,
        query: params.get("q") ?? "",
        sort: params.get("sort") ?? current.sort,
      }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialCategory]);

  const fabrics = useMemo(() => Array.from(new Set(products.map((product) => product.fabric).filter((fabric): fabric is string => fabric !== null))).sort(), []);
  const filtered = useMemo(() => filterCatalogue(products, filters), [filters]);

  useEffect(() => {
    if (firstUrlSync.current) {
      firstUrlSync.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (filters.category !== "All styles") params.set("category", filters.category);
    if (filters.fabric !== "All fabrics") params.set("fabric", filters.fabric);
    if (filters.size !== "All sizes") params.set("size", filters.size);
    if (filters.colour !== "All colours") params.set("colour", filters.colour);
    if (filters.maxPrice !== 1000) params.set("maxPrice", String(filters.maxPrice));
    if (filters.newOnly) params.set("new", "true");
    if (filters.availableOnly) params.set("available", "true");
    if (filters.sleeve !== "Any sleeve") params.set("sleeve", filters.sleeve);
    if (filters.moq !== "Any MOQ") params.set("moq", filters.moq);
    if (filters.query) params.set("q", filters.query);
    if (filters.sort !== "featured") params.set("sort", filters.sort);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [filters]);

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setVisible(12);
  };
  const clearFilters = () => setFilters({ ...defaultFilters, category: initialCategory });
  const activeFilters = Number(filters.category !== initialCategory && filters.category !== "All styles") + Number(filters.fabric !== "All fabrics") + Number(filters.size !== "All sizes") + Number(filters.colour !== "All colours") + Number(filters.maxPrice !== 1000) + Number(filters.newOnly) + Number(filters.availableOnly) + Number(filters.sleeve !== "Any sleeve") + Number(filters.moq !== "Any MOQ") + Number(Boolean(filters.query));

  return (
    <>
      <section className="catalogue-hero">
        <Image src={products[0].mainImage} alt={`Model wearing ${products[0].name}`} fill sizes="100vw" priority />
        <div className="catalogue-hero-shade" /><div className="catalogue-hero-copy"><span className="eyebrow">SUPPLIER-LISTED APPAREL</span><h1>{heading}</h1><p>Browse real catalogue products and request current wholesale details.</p><span className="catalogue-hero-count">{products.length} PRODUCTS <i /> {categories.filter((category) => category.slug !== "new-arrivals").length} CATEGORIES</span></div>
      </section>
      <div className="catalogue-layout section-shell">
        <aside className={`filter-sidebar ${filtersOpen ? "filter-sidebar-open" : ""}`}>
          <div className="filter-title"><span><SlidersHorizontal size={16} /> FILTERS {activeFilters > 0 && <b>{activeFilters}</b>}</span><button className="filter-close icon-button" onClick={() => setFiltersOpen(false)} aria-label="Close filters"><X size={18} /></button></div>
          <div className="filter-search"><Search size={16} /><input value={filters.query} onChange={(event) => setFilter("query", event.target.value)} placeholder="Search styles" aria-label="Search styles" /></div>
          <FilterGroup title="Category" defaultOpen><div className="filter-options">{["All styles", ...categories.map((category) => category.name)].map((category) => <button className={filters.category === category ? "filter-option-selected" : ""} key={category} onClick={() => setFilter("category", category)}>{category}<span>{category === "All styles" ? products.length : categories.find((entry) => entry.name === category)?.count ?? 0}</span></button>)}</div></FilterGroup>
          <FilterGroup title="Price per piece" defaultOpen><div className="price-filter"><div><span>₹0</span><strong>₹{currency.format(filters.maxPrice)}</strong></div><input type="range" min="100" max="1000" step="25" value={filters.maxPrice} onChange={(event) => setFilter("maxPrice", Number(event.target.value))} aria-label="Maximum price per piece" /></div></FilterGroup>
          <FilterGroup title="Fabric"><select className="filter-select" value={filters.fabric} onChange={(event) => setFilter("fabric", event.target.value)} aria-label="Filter by fabric"><option>All fabrics</option>{fabrics.map((fabric) => <option key={fabric}>{fabric}</option>)}</select></FilterGroup>
          <FilterGroup title="Size"><div className="size-filter">{["All sizes", "M", "L", "XL", "XXL"].map((size) => <button key={size} className={filters.size === size ? "selected" : ""} onClick={() => setFilter("size", size)}>{size === "All sizes" ? "All" : size}</button>)}</div></FilterGroup>
          <FilterGroup title="Colour"><select className="filter-select" value={filters.colour} onChange={(event) => setFilter("colour", event.target.value)} aria-label="Filter by colour"><option>All colours</option>{Array.from(new Set(products.flatMap((product) => product.colours))).sort().map((colour) => <option key={colour}>{colour}</option>)}</select></FilterGroup>
          <FilterGroup title="Sleeve type"><select className="filter-select" value={filters.sleeve} onChange={(event) => setFilter("sleeve", event.target.value)} aria-label="Filter by sleeve type"><option>Any sleeve</option><option>Short sleeve</option><option>Long sleeve</option></select></FilterGroup>
          <FilterGroup title="Minimum order"><select className="filter-select" value={filters.moq} onChange={(event) => setFilter("moq", event.target.value)} aria-label="Filter by minimum order quantity"><option>Any MOQ</option><option>18 pcs or less</option><option>24 pcs or less</option><option>25+ pcs</option></select></FilterGroup>
          <label className="new-arrivals-filter"><input type="checkbox" checked={filters.newOnly} onChange={(event) => setFilter("newOnly", event.target.checked)} /><span>New arrivals only</span><span className="new-dot" /></label>
          <label className="new-arrivals-filter"><input type="checkbox" checked={filters.availableOnly} onChange={(event) => setFilter("availableOnly", event.target.checked)} /><span>In-stock styles only</span></label>
          <button className="clear-filters" onClick={clearFilters}>Clear all filters <X size={14} /></button>
        </aside>
        {filtersOpen && <button className="filter-backdrop" onClick={() => setFiltersOpen(false)} aria-label="Close filters overlay" />}
        <div className="catalogue-main">
          <div className="catalogue-breadcrumb"><Link href="/">Home</Link><span>/</span><span>Shop all</span></div>
          <div className="catalogue-toolbar">
            <div><button className="mobile-filter-trigger" onClick={() => setFiltersOpen(true)}><Filter size={15} /> Filters {activeFilters > 0 && <b>{activeFilters}</b>}</button><p><strong>{filtered.length}</strong> styles <span>·</span> priced per piece, sold by complete set</p></div>
            <div className="catalogue-controls"><div className="view-switch"><button className={view === "grid" ? "active" : ""} aria-label="Grid view" onClick={() => setView("grid")}><LayoutGrid size={16} /></button><button className={view === "list" ? "active" : ""} aria-label="List view" onClick={() => setView("list")}><List size={17} /></button></div><label className="sort-select"><ArrowDownUp size={15} /><select value={filters.sort} onChange={(event) => setFilter("sort", event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="latest">Latest products</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select><ChevronDown size={14} /></label></div>
          </div>
          {filtered.length ? <div className={`product-grid ${view === "list" ? "product-list-view" : ""}`}>{filtered.slice(0, visible).map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="empty-catalogue"><span className="empty-icon"><Search size={22} /></span><h2>No styles found.</h2><p>Try adjusting your filters or search with a different term.</p><button className="button button-dark" onClick={clearFilters}>Clear filters <X size={14} /></button></div>}
          {visible < filtered.length && <div className="load-more"><span>Showing {Math.min(visible, filtered.length)} of {filtered.length} styles</span><button className="button button-outline" onClick={() => setVisible((count) => count + 12)}>Load more styles <ArrowUpRight size={15} /></button></div>}
        </div>
      </div>
    </>
  );
}

function FilterGroup({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return <details className="filter-group" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}><summary>{title}<ChevronDown size={15} /></summary><div className="filter-group-content">{children}</div></details>;
}

function parseMaxPrice(value: string | null, fallback: number) {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 100 && parsed <= 1000 ? parsed : fallback;
}
