import type { CartItem, EnquiryDetails, Product } from "@/types";

export type CartLine = CartItem & {
  product: Product;
  totalPieces: number;
  subtotal: number | null;
};

export function getPiecesPerSet(product: Product) {
  return product.piecesPerSet ?? 0;
}

export function isValidSetQuantity(product: Product, sets: number) {
  if (!product.piecesPerSet || product.piecesPerSet < 1) return false;
  return Number.isInteger(sets)
    && sets >= 1
    && sets * getPiecesPerSet(product) >= (product.minimumOrderQuantity ?? product.piecesPerSet);
}

export function calculateCart(items: CartItem[], catalog: Product[]) {
  const lines: CartLine[] = items.flatMap((item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    if (!product || !isValidSetQuantity(product, item.sets)) return [];
    const totalPieces = item.sets * getPiecesPerSet(product);
    return [{
      ...item,
      product,
      totalPieces,
      subtotal: !product.priceConfirmed
        ? null
        : product.priceUnit === "per-piece" && product.pricePerPiece !== null
          ? totalPieces * product.pricePerPiece
          : product.priceUnit === "per-set" && product.pricePerSet !== null
            ? item.sets * product.pricePerSet
            : null,
    }];
  });

  const subtotal = lines.every((line) => line.subtotal !== null)
    ? lines.reduce((total, line) => total + (line.subtotal ?? 0), 0)
    : null;
  return {
    lines,
    setCount: lines.reduce((total, line) => total + line.sets, 0),
    pieceCount: lines.reduce((total, line) => total + line.totalPieces, 0),
    subtotal,
  };
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function createWhatsAppMessage(details: EnquiryDetails, catalog: Product[], enquiryId: string) {
  const cart = calculateCart(details.items, catalog);
  const productLines = cart.lines.map((line) =>
    `• ${line.product.name} (${line.product.articleCode ?? "article pending"}) — ${line.sets} set(s), ${line.totalPieces} pcs${line.subtotal === null ? ", price on request" : `, approx. ${formatINR(line.subtotal)}`}`,
  );
  const selectedCategories = details.categories.length ? details.categories.join(", ") : "Not specified";

  return [
    "Hello, I am interested in a wholesale order.",
    "",
    `Enquiry ID: ${enquiryId}`,
    `Name: ${details.name}`,
    `Business: ${details.businessName}`,
    `Phone: ${details.phone}`,
    `City / State: ${details.city}, ${details.state}`,
    `Buyer type: ${details.buyerType}`,
    `Interested categories: ${selectedCategories}`,
    `Expected quantity: ${details.expectedQuantity}`,
    "",
    "Selected products:",
    ...(productLines.length ? productLines : ["Please share your current wholesale catalogue."]),
    "",
    cart.subtotal === null ? "Product pricing: to be confirmed in quotation." : `Estimated product value: ${formatINR(cart.subtotal)}`,
    details.requirements ? `Additional requirements: ${details.requirements}` : "",
    "",
    "Please share final availability, shipping, and quotation details. Thank you.",
  ].filter(Boolean).join("\n");
}

export function createWhatsAppUrl(message: string, phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "") {
  const digits = phone.replace(/\D/g, "");
  if (!isValidWhatsAppNumber(phone)) throw new Error("A valid international WhatsApp number must be configured.");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function isValidWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}
