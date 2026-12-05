import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { HeroSlider } from "@/components/hero-slider";
import { categories, products } from "@/lib/products";

const jackets = products.filter((product) => product.category === "Winter Jackets");
const hoodies = products.filter((product) => product.category === "Hoodies");
const premiumLayers = products.filter((product) => ["Sweaters", "Sweatshirts"].includes(product.category));
const reversibleJacket = products.find((product) => product.category === "Reversible Jackets");
const arrivals = products.filter((product) => product.isNew).slice(0, 4);

function ProductSection({ eyebrow, title, items, href, linkLabel }: {
  eyebrow: string;
  title: React.ReactNode;
  items: typeof products;
  href: string;
  linkLabel: string;
}) {
  return <section className="featured-section homepage-product-section">
    <div className="section-shell">
      <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><Link className="underlined-link" href={href}>{linkLabel} <ArrowUpRight size={15} /></Link></div>
      <div className="product-grid">{items.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
    </div>
  </section>;
}

export default function Home() {
  const winterCategory = categories.find((category) => category.slug === "winter-jackets");

  return <>
    <HeroSlider />
    <section className="intro-strip">
      <span className="eyebrow">THE KR ENTERPRISES WHOLESALE EDIT</span>
      <p>Real catalogue styles, <em>ready to explore.</em></p>
      <span>Browse supplier-listed articles, compare the available colours and sizes, and request a quote when a style fits your store.</span>
    </section>
    <section className="section-shell collection-section" id="collections">
      <div className="section-heading"><div><span className="eyebrow">SHOP BY CATEGORY</span><h2>Find your <em>next edit.</em></h2></div><Link className="underlined-link" href="/shop">View all products <ArrowUpRight size={15} /></Link></div>
      <div className="category-grid">
        {categories.filter((category) => category.slug !== "new-arrivals").map((category, index) => (
          <Link className={`category-card category-card-${index + 1}`} href={`/category/${category.slug}`} key={category.slug}>
            <Image src={category.image} alt={`${category.name} collection product photograph`} fill sizes="(max-width: 700px) 50vw, 25vw" />
            <span className="category-shade" /><span className="category-number">0{index + 1}</span>
            <span className="category-copy"><span>{String(category.count).padStart(2, "0")} ARTICLES</span><strong>{category.name}</strong></span>
            <span className="category-arrow"><ArrowUpRight size={17} /></span>
          </Link>
        ))}
      </div>
    </section>
    <ProductSection eyebrow="PREMIUM WINTER COLLECTION" title={<>Jackets made for <em>the season.</em></>} items={jackets} href={`/category/${winterCategory?.slug ?? "winter-jackets"}`} linkLabel="Shop jackets" />
    <ProductSection eyebrow="TRENDING HOODIES" title={<>Everyday layers, <em>Spurrey style.</em></>} items={hoodies} href="/category/hoodies" linkLabel="Shop hoodies" />
    <ProductSection eyebrow="PREMIUM SWEATSHIRTS" title={<>Comfort with <em>character.</em></>} items={premiumLayers} href="/shop?category=Sweatshirts" linkLabel="Explore layers" />
    {reversibleJacket && <section className="reversible-feature section-shell">
      <div className="reversible-feature-image"><Image src={reversibleJacket.mainImage} alt="Being Human reversible hooded jacket" fill sizes="(max-width: 800px) 100vw, 55vw" /></div>
      <div className="reversible-feature-copy"><span className="eyebrow">ONE JACKET · TWO WAYS TO WEAR</span><h2>Meet the <em>reversible.</em></h2><p>Six reversible colour pairs, a hood, a zipper closure and a six-piece assortment as described in the supplier catalogue.</p><Link className="button button-dark" href={`/product/${reversibleJacket.slug}`}>Explore the jacket <ArrowUpRight size={15} /></Link></div>
    </section>}
    <ProductSection eyebrow="NEWLY ADDED TO THE CATALOGUE" title={<>New arrivals, <em>just in.</em></>} items={arrivals} href="/new-arrivals" linkLabel="View new arrivals" />
    <section className="closing-cta">
      <div className="closing-cta-inner"><span className="eyebrow">WHOLESALE ENQUIRIES</span><h2>Ready to find<br />your next <em>bestseller?</em></h2><p>Ask us to confirm current prices, pack quantities and availability for the products you’re interested in.</p><div><Link className="button button-cream" href="/request-quotation">Request a quotation <ArrowUpRight size={15} /></Link><Link className="button button-dark-outline" href="/shop">Browse the catalogue <MessageCircle size={15} /></Link></div></div>
      <span className="cta-watermark">KR</span>
    </section>
  </>;
}
