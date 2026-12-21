import React from "react";
import { Link } from "react-router-dom";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { Logo } from "./Header";
import { useCatalog } from "../hooks/useCatalog";
import { categoryUrl } from "../Services/catalog";

const FooterHeading = ({ children }) => (
  <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-white">{children}</h3>
);

const FooterLink = ({ to, children }) => (
  <li>
    <Link to={to} className="text-sm text-neutral-400 transition-colors hover:text-brand">
      {children}
    </Link>
  </li>
);

const Footer = () => {
  const { categories } = useCatalog();

  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
            Authentic sports nutrition from brands you trust, delivered across India.
          </p>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">We accept</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {["UPI", "Cards", "Net banking", "Cash on delivery"].map((m) => (
              <span key={m} className="rounded border border-neutral-700 px-2 py-1 text-[11px] font-medium text-neutral-300">
                {m}
              </span>
            ))}
          </div>
        </div>

        <div>
          <FooterHeading>Shop</FooterHeading>
          <ul className="space-y-2.5">
            <FooterLink to="/products">All products</FooterLink>
            {categories.slice(0, 6).map((c) => (
              <FooterLink key={c.id} to={categoryUrl(c.name)}>
                {c.name}
              </FooterLink>
            ))}
          </ul>
        </div>

        <div>
          <FooterHeading>Account</FooterHeading>
          <ul className="space-y-2.5">
            <FooterLink to="/profile">My account</FooterLink>
            <FooterLink to="/profile#orders">Track orders</FooterLink>
            <FooterLink to="/wishlist">Wishlist</FooterLink>
            <FooterLink to="/cart">Cart</FooterLink>
            <FooterLink to="/about">About us</FooterLink>
          </ul>
        </div>

        <div>
          <FooterHeading>Customer care</FooterHeading>
          <ul className="space-y-3 text-sm text-neutral-400">
            <li className="flex items-start gap-3">
              <FiPhone className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <a href="tel:+919539159429" className="hover:text-brand">+91 95391 59429</a>
            </li>
            <li className="flex items-start gap-3">
              <FiMail className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <a href="mailto:fitforcecompany@gmail.com" className="break-all hover:text-brand">fitforcecompany@gmail.com</a>
            </li>
            <li className="flex items-start gap-3">
              <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              Calicut, Kerala, India
            </li>
          </ul>
          <Link to="/contact" className="btn btn-primary btn-sm mt-6">
            Contact us
          </Link>
        </div>
      </div>

      <div className="border-t border-neutral-800">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-neutral-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FitForce. All rights reserved.</p>
          <p>Free delivery on every order · Cash on delivery available</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
