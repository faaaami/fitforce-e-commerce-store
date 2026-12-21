import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

import api from "../Services/api";
import { useCatalog } from "../hooks/useCatalog";
import { categoryImage, categoryUrl } from "../Services/catalog";
import ProductCard from "../Components/ProductCard";
import ProductRail from "../Components/ProductRail";
import TrustStrip from "../Components/TrustStrip";
import { SectionHeader } from "../Components/ui";

const PromoTile = ({ to, eyebrow, title, image, tone }) => (
  <Link
    to={to}
    className={`group relative flex min-h-[190px] items-center overflow-hidden rounded-lg p-6 ${tone}`}
  >
    <div className="relative z-10 max-w-[55%]">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] opacity-70">{eyebrow}</p>
      <h3 className="heading-display mt-1 text-3xl">{title}</h3>
      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold underline decoration-2 underline-offset-4">
        Shop now <FiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </div>
    <img
      src={image}
      alt=""
      className="absolute -right-2 bottom-0 h-[92%] w-[50%] object-contain object-bottom mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
    />
  </Link>
);

const Hero = () => (
  <section className="container-x pt-4 sm:pt-6">
    <div className="grid gap-4 lg:grid-cols-[1.75fr_1fr]">
      {/* Main banner */}
      <div className="relative grid overflow-hidden rounded-lg bg-ink sm:grid-cols-[1.1fr_1fr]">
        <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Protein for every goal</p>
          <h1 className="heading-display mt-3 text-5xl text-white sm:text-6xl xl:text-7xl">
            Fuel every <span className="text-brand">rep.</span>
          </h1>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-neutral-300">
            Whey, creatine, pre-workout and everyday nutrition from the brands lifters actually use.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={categoryUrl("Protein Powder")} className="btn btn-primary btn-lg">
              Shop protein
            </Link>
            <Link to="/products" className="btn btn-lg border border-neutral-600 text-white hover:border-white">
              Browse all
            </Link>
          </div>
        </div>
        <div className="relative hidden items-end justify-center bg-brand sm:flex">
          <span className="heading-display pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 text-[7rem] leading-none text-ink/10 select-none">
            WHEY
          </span>
          <img
            src="/catogories/cato9.webp"
            alt="Whey protein tub"
            className="relative z-10 h-[88%] max-h-[340px] w-auto object-contain mix-blend-multiply"
          />
        </div>
      </div>

      {/* Side tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <PromoTile
          to={categoryUrl("Creatine")}
          eyebrow="Strength & power"
          title="Creatine"
          image="/catogories/cato2.webp"
          tone="bg-brand text-ink"
        />
        <PromoTile
          to={categoryUrl("Pre Workout")}
          eyebrow="Energy & focus"
          title="Pre-workout"
          image="/catogories/cato7.webp"
          tone="bg-surface text-ink"
        />
      </div>
    </div>
  </section>
);

const CategoryGrid = ({ categories, products }) => (
  <section className="container-x mt-16">
    <SectionHeader eyebrow="Find what you need" title="Shop by category" action={{ to: "/products", label: "View all" }} />
    <ul className="grid grid-cols-3 gap-3 sm:gap-4 md:grid-cols-6">
      {categories.map((c) => {
        const count = products.filter((p) => p.categoryName === c.name).length;
        return (
          <li key={c.id}>
            <Link to={categoryUrl(c.name)} className="group block text-center">
              <span className="block aspect-square overflow-hidden rounded-lg bg-surface ring-1 ring-transparent transition group-hover:ring-ink">
                <img
                  src={categoryImage(c.name, products)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-contain p-4 mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                />
              </span>
              <span className="mt-2.5 block text-sm font-semibold text-ink">{c.name}</span>
              <span className="block text-xs text-neutral-500">
                {count} {count === 1 ? "product" : "products"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
);

const PromoBanner = () => (
  <section className="container-x mt-16">
    <div className="relative overflow-hidden rounded-lg bg-ink px-6 py-10 sm:px-12 sm:py-12">
      <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-[repeating-linear-gradient(135deg,transparent_0_22px,rgba(250,204,21,0.08)_22px_44px)] md:block" />
      <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">No minimum order</p>
          <h2 className="heading-display mt-2 text-4xl text-white sm:text-5xl">
            Free delivery on <span className="text-brand">every order</span>
          </h2>
          <p className="mt-3 max-w-lg text-sm text-neutral-400">
            Pay online with UPI, cards or net banking through Razorpay, or choose cash on delivery at checkout.
          </p>
        </div>
        <Link to="/products" className="btn btn-primary btn-lg shrink-0">
          Start shopping <FiArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </section>
);

const CategoryTabs = ({ categories, products }) => {
  const tabs = useMemo(
    () => {
      const count = (name) => products.filter((p) => p.categoryName === name).length;
      return categories.filter((c) => count(c.name) > 0).sort((a, b) => count(b.name) - count(a.name));
    },
    [categories, products]
  );
  const [active, setActive] = useState(null);
  const current = active || tabs[0]?.name;
  const items = products.filter((p) => p.categoryName === current).slice(0, 8);

  if (!tabs.length) return null;

  return (
    <section className="container-x mt-16">
      <SectionHeader eyebrow="Most loved" title="Popular right now" action={{ to: categoryUrl(current), label: `Shop all ${current}` }} />
      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={current === t.name}
            onClick={() => setActive(t.name)}
            className={`h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${
              current === t.name ? "border-ink bg-ink text-white" : "border-neutral-300 bg-white text-neutral-700 hover:border-ink"
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
};

const Promises = () => (
  <section className="mt-20 border-t border-neutral-200 bg-surface">
    <div className="container-x grid gap-10 py-14 md:grid-cols-3">
      {[
        ["Genuine, every time", "Every product comes from the brand or its authorised distributor, sealed and within date."],
        ["Pay the way you like", "UPI, cards and net banking through Razorpay, or cash on delivery across India."],
        ["Real people to help", "Questions about an order or what to buy? Our Calicut team answers every message."],
      ].map(([title, text], i) => (
        <div key={title}>
          <span className="font-display text-4xl font-bold text-brand-600">0{i + 1}</span>
          <h3 className="mt-2 text-lg font-semibold text-ink">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{text}</p>
        </div>
      ))}
    </div>
  </section>
);

const Home = () => {
  const { products, categories } = useCatalog();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api
      .get("/product/featured")
      .then((res) => setFeatured(res.data.data || []))
      .catch((err) => console.error("Featured products failed", err));
  }, []);

  // Bestsellers: featured products first, topped up with the rest of the catalogue.
  const bestsellers = useMemo(() => {
    const ids = new Set(featured.map((p) => p.id));
    return [...featured, ...products.filter((p) => !ids.has(p.id))].slice(0, 10);
  }, [featured, products]);

  return (
    <>
      <Hero />
      <div className="container-x mt-6">
        <TrustStrip />
      </div>

      {categories.length > 0 && <CategoryGrid categories={categories} products={products} />}

      {bestsellers.length > 0 && (
        <section className="container-x mt-16">
          <SectionHeader eyebrow="Customer favourites" title="Bestsellers" action={{ to: "/products", label: "Shop all" }} />
          <ProductRail products={bestsellers} />
        </section>
      )}

      <PromoBanner />
      <CategoryTabs categories={categories} products={products} />
      <Promises />
    </>
  );
};

export default Home;
