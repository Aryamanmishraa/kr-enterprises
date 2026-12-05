"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { useBusinessSettings } from "@/components/business-settings-provider";
import { isValidWhatsAppNumber } from "@/lib/wholesale";

const instagramUrl = "https://www.instagram.com/krenterprises2026/";
const facebookUrl = "https://www.facebook.com/people/KR-Enterprises/61597409421864/?rdid=cRZHxsRHIxtQemHa&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1TvhepjzAX%2F%3Fref%3D1";

export function SiteFooter() {
  const business = useBusinessSettings();
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand-logo-link brand-logo-link-footer" href="/" aria-label={`${business.businessName} home`}><Image className="brand-logo" src="/kr-enterprises-logo.png" width={1536} height={768} alt="KR Enterprises" /></Link>
          <p>Thoughtful everyday apparel, supplied in wholesale sets for independent retailers and growing brands.</p>
          <span className="demo-note">DEMO BRAND · BUSINESS DETAILS TO BE CONFIGURED</span>
        </div>
        <div className="footer-column"><span className="footer-heading">EXPLORE</span><Link href="/shop">Shop all</Link><Link href="/shop?new=true">New arrivals</Link><Link href="/wholesale-pricing">Wholesale pricing</Link><Link href="/about">Our story</Link></div>
        <div className="footer-column"><span className="footer-heading">HELP</span><Link href="/contact">Contact us</Link><Link href="/faq">FAQs</Link><Link href="/shipping">Shipping policy</Link><Link href="/returns">Returns policy</Link></div>
        <div className="footer-column footer-contact"><span className="footer-heading">SAY HELLO</span>{business.email ? <a href={`mailto:${business.email}`}><Mail size={15} /> {business.email}</a> : <p><Mail size={15} /> Contact email not configured</p>}{business.phone ? <a href={`tel:${business.phone}`}><Phone size={15} /> {business.phone}</a> : isValidWhatsAppNumber(business.whatsappNumber) ? <a href={`https://wa.me/${business.whatsappNumber.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"><Phone size={15} /> WhatsApp wholesale team</a> : <p><Phone size={15} /> WhatsApp number not configured</p>}{business.address ? <p><MapPin size={15} /> {business.address}</p> : <p><MapPin size={15} /> Business address to be added</p>}<a href={business.socialLinks.instagram || instagramUrl} target="_blank" rel="noopener noreferrer"><InstagramIcon /> Instagram</a><a href={business.socialLinks.facebook || facebookUrl} target="_blank" rel="noopener noreferrer"><FacebookIcon /> Facebook</a></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} KR Enterprises. Demo storefront.</span><span className="footer-credit">Developed by Aryaman Mishra</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/admin/login">Admin</Link></div><span>WHOLESALE, WITH INTENTION.</span></div>
    </footer>
  );
}

function InstagramIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.6-4.5 4.6V10H6.7v3h2.9v8z" />
    </svg>
  );
}
