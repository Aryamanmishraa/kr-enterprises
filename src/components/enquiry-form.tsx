"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { categories, getProductById, products } from "@/lib/products";
import { createWhatsAppMessage, createWhatsAppUrl, isValidWhatsAppNumber } from "@/lib/wholesale";
import { useShopStore } from "@/store/use-shop-store";

const enquiryFormSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(120),
  businessName: z.string().trim().min(2, "Enter your business name").max(160),
  phone: z.string().trim().regex(/^\+?[0-9\s()-]{8,20}$/, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email address"),
  city: z.string().trim().min(2, "Enter your city").max(100),
  state: z.string().trim().min(2, "Enter your state").max(100),
  buyerType: z.string().min(1, "Choose a buyer type"),
  gstNumber: z.string().trim().max(20).optional(),
  categories: z.array(z.string()).min(1, "Choose at least one category"),
  expectedQuantity: z.string().min(1, "Choose an expected quantity"),
  requirements: z.string().max(1500).optional(),
});

type FormValues = z.infer<typeof enquiryFormSchema>;
type Submission = { enquiryId: string; whatsappUrl?: string };

export function EnquiryForm() {
  const searchParams = useSearchParams();
  const productParam = searchParams.get("product");
  const requestedProduct = productParam ? getProductById(productParam) : undefined;
  const cart = useShopStore((state) => state.cart);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const selectedItems = useMemo(() => {
    const items = new Map(cart.map((item) => [item.productId, item.sets]));
    if (requestedProduct?.piecesPerSet && !items.has(requestedProduct.id)) items.set(requestedProduct.id, 1);
    return Array.from(items, ([productId, sets]) => ({ productId, sets }));
  }, [cart, requestedProduct]);
  const selectedProducts = selectedItems.map((item) => getProductById(item.productId)).filter((item) => item !== undefined);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      categories: requestedProduct ? [requestedProduct.category] : [],
      expectedQuantity: "",
      requirements: requestedProduct && !requestedProduct.piecesPerSet
        ? `Please share availability and wholesale pricing for ${requestedProduct.name}${requestedProduct.articleCode ? ` (article ${requestedProduct.articleCode})` : ""}.`
        : "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (selectedProducts.some((product) => product.stock !== null && product.stock < 1)) {
      setSubmitError("One or more selected products are currently unavailable. Remove them from your cart and try again.");
      return;
    }
    setSaving(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, items: selectedItems }),
      });
      const result = await response.json() as { enquiryId?: string; error?: string; whatsappNumber?: string };
      if (!response.ok || !result.enquiryId) throw new Error(result.error ?? "We could not save your enquiry. Please try again.");
      const details = { ...values, items: selectedItems };
      const number = result.whatsappNumber ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
      const whatsappUrl = isValidWhatsAppNumber(number)
        ? createWhatsAppUrl(createWhatsAppMessage(details, products, result.enquiryId), number)
        : undefined;
      setSubmission({ enquiryId: result.enquiryId, whatsappUrl });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "We could not save your enquiry. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (submission) return <div className="enquiry-confirmation">
    <span className="empty-icon"><Check size={23} /></span>
    <span className="eyebrow">ENQUIRY SAVED</span>
    <h2>Thank you. We have your details.</h2>
    <p>Your reference is <strong>{submission.enquiryId}</strong>. This is a pending enquiry; it is not an order or payment confirmation.</p>
    {submission.whatsappUrl ? <a className="button button-dark" href={submission.whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> Continue to WhatsApp</a> : <p className="form-status error">WhatsApp is not configured. The enquiry has been saved, but direct messaging is unavailable until a number is added.</p>}
    <Link className="confirmation-back" href="/shop">Continue browsing <ArrowRight size={14} /></Link>
  </div>;

  return <form className="form-shell enquiry-form" onSubmit={handleSubmit(onSubmit)} noValidate>
    {(selectedProducts.length > 0 || (requestedProduct && !requestedProduct.piecesPerSet)) && <div className="enquiry-selected"><span className="eyebrow">YOUR SELECTION</span>{selectedProducts.map((product) => <p key={product.id}>{product.name} <span>· {product.articleCode ?? "article pending"}</span></p>)}{requestedProduct && !requestedProduct.piecesPerSet && <p>{requestedProduct.name} <span>· {requestedProduct.articleCode ?? "article pending"} · product enquiry</span></p>}</div>}
    <div className="form-grid">
      <Field id="enquiry-name" label="Full name" error={errors.name?.message}><input id="enquiry-name" autoComplete="name" {...register("name")} /></Field>
      <Field id="enquiry-business" label="Business / shop name" error={errors.businessName?.message}><input id="enquiry-business" autoComplete="organization" {...register("businessName")} /></Field>
      <Field id="enquiry-phone" label="Mobile number" error={errors.phone?.message}><input id="enquiry-phone" autoComplete="tel" inputMode="tel" {...register("phone")} /></Field>
      <Field id="enquiry-email" label="Business email" error={errors.email?.message}><input id="enquiry-email" autoComplete="email" type="email" {...register("email")} /></Field>
      <Field id="enquiry-city" label="City" error={errors.city?.message}><input id="enquiry-city" autoComplete="address-level2" {...register("city")} /></Field>
      <Field id="enquiry-state" label="State" error={errors.state?.message}><input id="enquiry-state" autoComplete="address-level1" {...register("state")} /></Field>
      <Field id="enquiry-buyer-type" label="Buyer type" error={errors.buyerType?.message}><select id="enquiry-buyer-type" {...register("buyerType")}><option value="">Select buyer type</option><option>Retail store</option><option>Online seller</option><option>Distributor</option><option>Brand / private label</option><option>Other business</option></select></Field>
      <Field id="enquiry-gst" label="GST number (optional)" error={errors.gstNumber?.message}><input id="enquiry-gst" autoComplete="off" {...register("gstNumber")} /></Field>
      <Field id="enquiry-quantity" label="Expected order quantity" error={errors.expectedQuantity?.message}><select id="enquiry-quantity" {...register("expectedQuantity")}><option value="">Select an approximate range</option><option>1–5 sets</option><option>6–20 sets</option><option>21–50 sets</option><option>50+ sets</option><option>Discuss with me</option></select></Field>
      <Field label="Interested categories" error={errors.categories?.message}><div className="checkbox-group" role="group" aria-label="Interested categories">{categories.map((category) => <label key={category.slug}><input type="checkbox" value={category.name} {...register("categories")} />{category.name}</label>)}</div></Field>
      <Field id="enquiry-requirements" label="Additional requirements (optional)" error={errors.requirements?.message} full><textarea id="enquiry-requirements" placeholder="Tell us about your preferred styles, sizes or delivery timeline." {...register("requirements")} /></Field>
    </div>
    {submitError && <p className="form-status error" role="alert">{submitError}</p>}
    <button className="button button-dark form-submit" type="submit" disabled={saving}>{saving ? "Saving your enquiry…" : "Submit enquiry"} <ArrowRight size={15} /></button>
    <p className="form-note">Your enquiry is saved before WhatsApp opens. Submitting does not place an order or confirm stock, pricing, delivery or payment. <Link href="/privacy">Privacy details</Link>.</p>
  </form>;
}

function Field({ id, label, error, full, children }: { id?: string; label: string; error?: string; full?: boolean; children: React.ReactNode }) {
  return <div className={`field ${full ? "full" : ""}`}>{id ? <label htmlFor={id}>{label}</label> : <span className="field-label">{label}</span>}{children}{error && <span className="field-error" role="alert">{error}</span>}</div>;
}
