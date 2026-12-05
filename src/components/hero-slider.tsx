"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

const slides = [
  {
    image: "/images/products/focus-skin-pu-jacket-151/main.webp",
    alt: "Model wearing the Focus Skin PU padded winter jacket",
    lineOne: "Good taste.",
    lineTwo: "Warmth,",
    lastWord: "considered.",
    description: "Explore the Focus Skin PU jacket and the latest supplier-listed winter layers.",
    label: "01 — PREMIUM WINTER",
  },
  {
    image: "/images/products/outlender-patti-jacket-1501/main.webp",
    alt: "Model wearing the Outlender Patti winter jacket",
    lineOne: "Your next",
    lineTwo: "winter",
    lastWord: "favourite.",
    description: "Shop real catalogue photography and request details for the Outlender Patti jacket.",
    label: "02 — OUTLENDER 1501",
  },
  {
    image: "/images/products/spurrey-printed-hoodie-bd-7804-v/main.webp",
    alt: "Model wearing the Spurrey BD-7804/V printed hoodie",
    lineOne: "Layers worth",
    lineTwo: "coming",
    lastWord: "back for.",
    description: "Browse the Spurrey hoodie range and ask our team to confirm the wholesale details.",
    label: "03 — SPURREY HOODIES",
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 7000);
    return () => window.clearInterval(timer);
  }, []);

  const slide = slides[active];
  const step = (direction: number) => setActive((current) => (current + direction + slides.length) % slides.length);

  return <section className="hero" aria-roledescription="carousel" aria-label="Featured wholesale collections">
    {slides.map((item, index) => <Image key={item.image} src={item.image} alt={index === active ? item.alt : ""} fill priority={index === 0} sizes="100vw" className={`hero-image ${index === active ? "hero-image-active" : ""}`} aria-hidden={index !== active} />)}
    <div className="hero-shade" />
    <div className="hero-content" key={active}>
      <div className="hero-kicker"><span />THE KR ENTERPRISES COLLECTION <span className="kicker-line" /></div>
      <h1>{slide.lineOne}<br /><em>{slide.lineTwo}</em> {slide.lastWord}</h1>
      <p>{slide.description}</p>
      <div className="hero-buttons"><Link className="button button-cream" href="/shop">Explore the collection <ArrowUpRight size={16} /></Link><Link className="text-link-light" href="/wholesale-pricing">How wholesale works <ArrowRight size={15} /></Link></div>
      <div className="hero-caption"><span>{slide.label}</span><span>SUPPLIER CATALOGUE</span></div>
    </div>
    <Link className="hero-scroll" href="/#collections" aria-label="Scroll to collections"><ArrowDown size={16} />SCROLL TO EXPLORE</Link>
    <div className="hero-controls"><button onClick={() => step(-1)} aria-label="Previous featured collection"><ArrowLeft size={15} /></button><div>{slides.map((item, index) => <button key={item.label} className={index === active ? "active" : ""} onClick={() => setActive(index)} aria-label={`Show slide ${index + 1}`} aria-current={index === active ? "true" : undefined} />)}</div><button onClick={() => step(1)} aria-label="Next featured collection"><ArrowRight size={15} /></button></div>
    <div className="hero-index">0{active + 1} <span>/</span> 0{slides.length}</div>
  </section>;
}
