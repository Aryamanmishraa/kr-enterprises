import { model, models, Schema, type InferSchemaType } from "mongoose";

const seoSchema = new Schema({
  title: { type: String, trim: true, maxlength: 70 },
  description: { type: String, trim: true, maxlength: 170 },
  canonicalUrl: { type: String, trim: true },
}, { _id: false });

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["admin", "staff"], default: "staff", required: true },
  active: { type: Boolean, default: true },
}, { timestamps: true });

const categorySchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, trim: true, maxlength: 500 },
  image: { type: String, trim: true },
  visible: { type: Boolean, default: true },
  isDemo: { type: Boolean, default: false },
  seo: seoSchema,
}, { timestamps: true });

const productSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  articleCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
  sku: { type: String, unique: true, sparse: true, uppercase: true, trim: true },
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
  collection: { type: Schema.Types.ObjectId, ref: "Collection", index: true },
  description: { type: String, required: true, maxlength: 5000 },
  fabric: { type: String, required: true, trim: true },
  gsm: { type: Number, min: 0 },
  pricePerPiece: { type: Number, required: true, min: 0 },
  sizes: [{ type: String, trim: true }],
  colours: [{ type: String, trim: true }],
  piecesPerSet: { type: Number, required: true, min: 1 },
  minimumOrderQuantity: { type: Number, required: true, min: 1 },
  stock: { type: Number, default: 0, min: 0 },
  images: [{ url: String, publicId: String, alt: String }],
  featured: { type: Boolean, default: false },
  visible: { type: Boolean, default: true },
  isNew: { type: Boolean, default: false },
  isDemo: { type: Boolean, default: false },
  seo: seoSchema,
}, { timestamps: true });
productSchema.index({ name: "text", articleCode: "text", sku: "text", fabric: "text", colours: "text" });

const collectionSchema = new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, trim: true },
  image: { type: String, trim: true },
  products: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  visible: { type: Boolean, default: true },
  seo: seoSchema,
}, { timestamps: true });

const customerSchema = new Schema({
  name: { type: String, required: true, trim: true },
  businessName: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true, index: true },
  phone: { type: String, required: true, trim: true, index: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  buyerType: { type: String, trim: true },
  gstNumber: { type: String, uppercase: true, trim: true },
}, { timestamps: true });

const enquirySchema = new Schema({
  enquiryId: { type: String, required: true, unique: true, index: true },
  customer: { type: Schema.Types.ObjectId, ref: "Customer" },
  contact: {
    name: String, businessName: String, email: String, phone: String, city: String, state: String,
    buyerType: String, gstNumber: String, categories: [String], expectedQuantity: String, requirements: String,
  },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    productId: String, name: String, articleCode: String, sets: { type: Number, min: 1 },
    piecesPerSet: Number, totalPieces: Number, pricePerPiece: Number, subtotal: Number,
  }],
  estimatedSubtotal: { type: Number, min: 0, required: true },
  status: { type: String, enum: ["pending", "quotation-sent", "confirmed", "closed"], default: "pending", index: true },
  source: { type: String, enum: ["website", "admin"], default: "website" },
  whatsappOpenedAt: Date,
}, { timestamps: true });

const orderSchema = new Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  enquiry: { type: Schema.Types.ObjectId, ref: "Enquiry" },
  customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    name: String, articleCode: String, sets: { type: Number, min: 1 },
    piecesPerSet: Number, totalPieces: Number, pricePerPiece: Number, subtotal: Number,
  }],
  subtotal: { type: Number, required: true, min: 0 },
  taxAmount: { type: Number, default: 0, min: 0 },
  shippingAmount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ["pending", "quotation-sent", "confirmed", "processing", "dispatched", "delivered", "cancelled"], default: "pending", index: true },
  statusHistory: [{ status: String, note: String, changedBy: { type: Schema.Types.ObjectId, ref: "User" }, changedAt: { type: Date, default: Date.now } }],
}, { timestamps: true });

const bannerSchema = new Schema({
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, trim: true },
  image: { type: String, required: true },
  href: { type: String, trim: true },
  active: { type: Boolean, default: false },
  startsAt: Date,
  endsAt: Date,
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

const testimonialSchema = new Schema({
  name: { type: String, required: true, trim: true },
  businessName: { type: String, trim: true },
  quote: { type: String, required: true, maxlength: 1000 },
  approved: { type: Boolean, default: false },
  submittedAt: { type: Date, default: Date.now },
}, { timestamps: true });

const businessSettingsSchema = new Schema({
  key: { type: String, required: true, unique: true, lowercase: true },
  businessName: { type: String, default: "KR Enterprises" },
  whatsappNumber: { type: String, trim: true },
  email: { type: String, trim: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  gstNumber: { type: String, trim: true },
  taxRate: { type: Number, default: 0, min: 0, max: 100 },
  shippingPolicy: { type: String, trim: true },
  paymentTerms: { type: String, trim: true },
  confirmedTrustClaims: [{ type: String, trim: true }],
  socialLinks: { instagram: String, facebook: String, youtube: String },
}, { timestamps: true });

export type UserDocument = InferSchemaType<typeof userSchema>;
export type ProductDocument = InferSchemaType<typeof productSchema>;
export type EnquiryDocument = InferSchemaType<typeof enquirySchema>;
export const User = models.User ?? model("User", userSchema);
export const Category = models.Category ?? model("Category", categorySchema);
export const Product = models.Product ?? model("Product", productSchema);
export const Collection = models.Collection ?? model("Collection", collectionSchema);
export const Customer = models.Customer ?? model("Customer", customerSchema);
export const Enquiry = models.Enquiry ?? model("Enquiry", enquirySchema);
export const Order = models.Order ?? model("Order", orderSchema);
export const Banner = models.Banner ?? model("Banner", bannerSchema);
export const Testimonial = models.Testimonial ?? model("Testimonial", testimonialSchema);
export const BusinessSettings = models.BusinessSettings ?? model("BusinessSettings", businessSettingsSchema);
