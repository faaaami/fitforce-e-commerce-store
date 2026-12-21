import React, { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { FiLock } from "react-icons/fi";
import { Logo } from "../Components/Header";

/** Minimal, distraction-free chrome for checkout, like most stores use. */
const CheckoutLayout = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="bg-ink">
        <div className="container-x flex h-16 items-center justify-between">
          <Logo />
          <span className="flex items-center gap-2 text-sm font-medium text-neutral-300">
            <FiLock className="h-4 w-4 text-brand" /> Secure checkout
          </span>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-neutral-200 bg-white">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-neutral-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FitForce</p>
          <p>
            Need help? <Link to="/contact" className="link">Contact us</Link> or call +91 95391 59429
          </p>
        </div>
      </footer>
    </div>
  );
};

export default CheckoutLayout;
