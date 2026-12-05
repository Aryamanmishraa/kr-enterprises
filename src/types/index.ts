export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  articleCode: string | null;
  productCode: string | null;
  category: string;
  description: string;
  fabric: string | null;
  gsm: number | null;
  pricePerPiece: number | null;
  pricePerSet: number | null;
  printedPrice: number | null;
  priceConfirmed: boolean;
  priceUnit: "per-piece" | "per-set" | null;
  sizes: string[];
  colours: string[];
  colourImages: { colour: string; image: string }[];
  mainImage: string;
  catalogueImage: string;
  originalCatalogueImage: string;
  catalogueDimensions: { width: number; height: number };
  detailImages: string[];
  features: string[];
  adminReview: string[];
  minimumOrderQuantity: number | null;
  piecesPerSet: number | null;
  stock: number | null;
  images: string[];
  isNew: boolean;
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
  sleeveType?: "Short sleeve" | "Long sleeve";
  fit?: "Regular" | "Oversized";
  isDemo: boolean;
};

export type CartItem = {
  productId: string;
  sets: number;
};

export type EnquiryDetails = {
  name: string;
  businessName: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  buyerType: string;
  gstNumber?: string;
  categories: string[];
  expectedQuantity: string;
  requirements?: string;
  items: CartItem[];
};
