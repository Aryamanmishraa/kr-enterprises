import { describe, expect, it } from "vitest";
import type { Product } from "../src/types";
import { calculateCart, createWhatsAppMessage, createWhatsAppUrl, isValidSetQuantity, isValidWhatsAppNumber } from "../src/lib/wholesale";
import { filterCatalogue, type CatalogueFilters } from "../src/lib/catalogue";
import { categories, products } from "../src/lib/products";

const product: Product = {
  id: "demo-1",
  slug: "classic-tee",
  name: "Classic Tee",
  brand: "Demo",
  articleCode: "UW-001",
  productCode: null,
  category: "T-Shirts",
  description: "A demo cotton tee.",
  fabric: "Combed cotton",
  gsm: 180,
  pricePerPiece: 250,
  pricePerSet: null,
  printedPrice: null,
  priceConfirmed: true,
  priceUnit: "per-piece",
  sizes: ["M", "L", "XL", "XXL"],
  colours: ["Black", "White", "Navy", "Stone", "Green", "Burgundy"],
  colourImages: [],
  mainImage: "/demo.webp",
  catalogueImage: "/demo-catalogue.webp",
  originalCatalogueImage: "/demo-original.webp",
  catalogueDimensions: { width: 1, height: 1 },
  detailImages: [],
  features: [],
  adminReview: [],
  minimumOrderQuantity: 24,
  piecesPerSet: 24,
  stock: 5,
  images: [],
  isNew: false,
  isFeatured: false,
  seoTitle: "Classic Tee",
  seoDescription: "Demo product.",
  sleeveType: "Short sleeve",
  fit: "Regular",
  isDemo: true,
};

describe("wholesale set calculations", () => {
  it("calculates whole-set counts, total pieces and line subtotals", () => {
    expect(calculateCart([{ productId: product.id, sets: 2 }], [product])).toMatchObject({
      setCount: 2,
      pieceCount: 48,
      subtotal: 12000,
      lines: [{ totalPieces: 48, subtotal: 12000 }],
    });
  });

  it("rejects fractional, zero and below-MOQ set quantities", () => {
    const higherMoq = { ...product, minimumOrderQuantity: 25 };
    expect(isValidSetQuantity(product, 1)).toBe(true);
    expect(isValidSetQuantity(higherMoq, 1)).toBe(false);
    expect(isValidSetQuantity(product, 0)).toBe(false);
    expect(isValidSetQuantity(product, 1.5)).toBe(false);
    expect(calculateCart([{ productId: product.id, sets: 0 }], [product]).lines).toHaveLength(0);
  });

  it("skips stale cart items that do not exist in the active catalogue", () => {
    expect(calculateCart([{ productId: "removed", sets: 1 }], [product])).toMatchObject({
      lines: [],
      setCount: 0,
      pieceCount: 0,
      subtotal: 0,
    });
  });
});

describe("demo catalogue and filtering", () => {
  const defaultFilters: CatalogueFilters = {
    category: "All styles",
    fabric: "All fabrics",
    size: "All sizes",
    colour: "All colours",
    maxPrice: 1000,
    newOnly: false,
    availableOnly: false,
    sleeve: "Any sleeve",
    moq: "Any MOQ",
    query: "",
    sort: "featured",
  };

  it("provides at least 40 uniquely identified demo product records", () => {
    expect(products.length).toBeGreaterThanOrEqual(40);
    expect(new Set(products.map((item) => item.id)).size).toBe(products.length);
    expect(new Set(products.map((item) => item.articleCode)).size).toBe(products.length);
    expect(categories.map((item) => item.name)).toEqual(expect.arrayContaining([
      "T-Shirts", "Polo T-Shirts", "Hoodies", "Sweatshirts", "Winter Jackets",
      "Full Sleeve T-Shirts", "Oversized T-Shirts", "New Arrivals",
    ]));
    expect(products.every((item) => item.isDemo)).toBe(true);
  });

  it("filters by category, availability and product search and sorts by price", () => {
    const fullSleeves = filterCatalogue(products, { ...defaultFilters, category: "Full Sleeve T-Shirts" });
    expect(fullSleeves.length).toBeGreaterThan(0);
    expect(fullSleeves.every((item) => item.category === "T-Shirts" && item.sleeveType === "Long sleeve")).toBe(true);

    const inStock = filterCatalogue(products, { ...defaultFilters, availableOnly: true });
    expect(inStock.length).toBeGreaterThan(0);
    expect(inStock.every((item) => item.stock !== null && item.stock > 0)).toBe(true);

    const searched = filterCatalogue(products, { ...defaultFilters, query: "UW-001" });
    expect(searched.map((item) => item.articleCode)).toContain("UW-001");

    const sorted = filterCatalogue(products, { ...defaultFilters, sort: "price-low" });
    expect(sorted[0].pricePerPiece).toBeLessThanOrEqual(sorted.at(-1)?.pricePerPiece ?? 0);
  });
});

describe("WhatsApp quotation messages", () => {
  it("includes the enquiry reference and itemised set quantities", () => {
    const message = createWhatsAppMessage({
      name: "A Buyer",
      businessName: "Sample Shop",
      phone: "+919999999999",
      email: "buyer@example.com",
      city: "Delhi",
      state: "Delhi",
      buyerType: "Retail store",
      categories: ["T-Shirts"],
      expectedQuantity: "1–5 sets",
      items: [{ productId: product.id, sets: 2 }],
    }, [product], "ENQ-123");

    expect(message).toContain("Enquiry ID: ENQ-123");
    expect(message).toContain("UW-001");
    expect(message).toContain("2 set(s), 48 pcs");
  });

  it("URL-encodes the message and validates international WhatsApp numbers", () => {
    const url = createWhatsAppUrl("Wholesale enquiry & details", "+91 98765 43210");
    expect(url).toBe("https://wa.me/919876543210?text=Wholesale%20enquiry%20%26%20details");
    expect(isValidWhatsAppNumber("+91 98765 43210")).toBe(true);
    expect(isValidWhatsAppNumber("not-configured")).toBe(false);
    expect(() => createWhatsAppUrl("Hello", "")).toThrow("A valid international WhatsApp number");
  });
});
