import type { Product } from "@/types";

export type CatalogueFilters = {
  category: string;
  fabric: string;
  size: string;
  colour: string;
  maxPrice: number;
  newOnly: boolean;
  availableOnly: boolean;
  sleeve: string;
  moq: string;
  query: string;
  sort: string;
};

export function filterCatalogue(catalog: Product[], filters: CatalogueFilters) {
  let result = catalog.filter((product) => {
    const term = filters.query.trim().toLowerCase();
    const matchesSearch = !term || [product.name, product.brand, product.articleCode, product.productCode, product.category, product.fabric, ...product.colours]
      .some((value) => value?.toLowerCase().includes(term));
    const matchesCategory = filters.category === "All styles"
      || product.category === filters.category
      || (filters.category === "New Arrivals" && product.isNew);
    const matchesFabric = filters.fabric === "All fabrics" || product.fabric === filters.fabric;
    const matchesSize = filters.size === "All sizes" || product.sizes.includes(filters.size);
    const matchesColour = filters.colour === "All colours" || product.colours.some((colour) => colour.toLowerCase() === filters.colour.toLowerCase());
    const matchesSleeve = filters.sleeve === "Any sleeve" || product.sleeveType === filters.sleeve;
    const matchesMoq = filters.moq === "Any MOQ"
      || (product.minimumOrderQuantity !== null && filters.moq === "18 pcs or less" && product.minimumOrderQuantity <= 18)
      || (product.minimumOrderQuantity !== null && filters.moq === "24 pcs or less" && product.minimumOrderQuantity <= 24)
      || (product.minimumOrderQuantity !== null && filters.moq === "25+ pcs" && product.minimumOrderQuantity >= 25);
    return matchesSearch && matchesCategory && matchesFabric && matchesSize && matchesColour && matchesSleeve
      && matchesMoq && (product.pricePerPiece === null || product.pricePerPiece <= filters.maxPrice)
      && (!filters.newOnly || product.isNew)
      && (!filters.availableOnly || (product.stock !== null && product.stock > 0));
  });

  switch (filters.sort) {
    case "price-low": result = [...result].sort((a, b) => (a.pricePerPiece ?? Infinity) - (b.pricePerPiece ?? Infinity)); break;
    case "price-high": result = [...result].sort((a, b) => (b.pricePerPiece ?? -Infinity) - (a.pricePerPiece ?? -Infinity)); break;
    case "name": result = [...result].sort((a, b) => a.name.localeCompare(b.name)); break;
    case "latest": result = [...result].sort((a, b) => b.id.localeCompare(a.id)); break;
    default: result = [...result].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }
  return result;
}
