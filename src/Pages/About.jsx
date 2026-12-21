import React from "react";
import { Link } from "react-router-dom";
import TrustStrip from "../Components/TrustStrip";
import { Breadcrumbs } from "../Components/ui";

const VALUES = [
  ["Clean & authentic", "Every product is carefully sourced and checked before it reaches you."],
  ["No fake claims", "Clear labels and honest descriptions. No miracle promises, no hidden blends."],
  ["Fair pricing", "Real value for money, with free delivery on every order."],
  ["For everyone", "Built for first-time gym-goers and seasoned athletes alike."],
];

const About = () => (
  <>
    <section className="bg-ink text-white">
      <div className="container-x py-14 sm:py-20">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "About us" }]} />
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-brand">Our story</p>
        <h1 className="heading-display mt-3 max-w-3xl text-5xl sm:text-6xl">
          Fitness should be <span className="text-brand">honest.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-neutral-300">
          FitForce was created with one simple belief: supplements should be trustworthy, accessible and built for real people,
          not just professional athletes.
        </p>
      </div>
    </section>

    <section className="container-x grid gap-10 py-14 md:grid-cols-2 md:gap-16">
      <div>
        <h2 className="heading-display text-3xl">Why we started</h2>
        <p className="mt-4 leading-relaxed text-neutral-700">
          We started FitForce after struggling to find supplements we could actually trust. Too many brands promised miracles,
          hid ingredients, or charged premium prices without real value.
        </p>
        <p className="mt-4 leading-relaxed text-neutral-700">
          So we built something different: a store focused on transparency, quality and results that speak for themselves.
        </p>
      </div>
      <ul className="grid gap-px overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 sm:grid-cols-2">
        {VALUES.map(([title, text]) => (
          <li key={title} className="bg-white p-5">
            <span className="mb-3 block h-1 w-8 bg-brand" />
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600">{text}</p>
          </li>
        ))}
      </ul>
    </section>

    <section className="container-x">
      <TrustStrip />
    </section>

    <section className="container-x py-16 text-center">
      <h2 className="heading-display text-4xl">More than a store</h2>
      <p className="mx-auto mt-3 max-w-2xl text-neutral-600">
        FitForce is about discipline, consistency and becoming a stronger version of yourself every day. We're proud to be part of
        your journey.
      </p>
      <Link to="/products" className="btn btn-primary btn-lg mt-7">
        Shop the range
      </Link>
    </section>
  </>
);

export default About;
