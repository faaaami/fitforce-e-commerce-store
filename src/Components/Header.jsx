import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FiHeart,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiX,
} from "react-icons/fi";

import { displayName, useAuth } from "../Contexts/AuthContext";
import { useCart } from "../Contexts/CartContext";
import { useWishlist } from "../Contexts/WishlistContext";
import NotificationBell from "./NotificationBell";
import { useCatalog } from "../hooks/useCatalog";
import { categoryUrl } from "../Services/catalog";
import { formatPrice } from "../utils/format";

export const Logo = ({ light = true }) => (
  <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="FitForce home">
    <span className="flex h-8 w-8 items-center justify-center rounded bg-brand font-display text-xl font-extrabold text-ink">
      F
    </span>
    <span className={`font-display text-2xl font-extrabold uppercase tracking-tight ${light ? "text-white" : "text-ink"}`}>
      Fit<span className="text-brand">Force</span>
    </span>
  </Link>
);

const SearchBox = ({ products, onDone, autoFocus = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const initial = new URLSearchParams(location.search).get("search") || "";
  const [query, setQuery] = useState(initial);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const term = query.trim().toLowerCase();
  const suggestions = useMemo(() => {
    if (term.length < 2) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.categoryName?.toLowerCase().includes(term)
      )
      .slice(0, 6);
  }, [products, term]);

  const submit = (e) => {
    e.preventDefault();
    setOpen(false);
    onDone?.();
    navigate(term ? `/products?search=${encodeURIComponent(query.trim())}` : "/products");
  };

  const pick = (id) => {
    setOpen(false);
    setQuery("");
    onDone?.();
    navigate(`/products/${id}`);
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <form onSubmit={submit} role="search">
        <label htmlFor="site-search" className="sr-only">
          Search products
        </label>
        <input
          id="site-search"
          type="search"
          value={query}
          autoFocus={autoFocus}
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search whey, creatine, pre-workout…"
          className="h-11 w-full rounded-md border border-transparent bg-white pl-4 pr-12 text-sm text-ink placeholder:text-neutral-500 outline-none focus:border-brand focus:ring-2 focus:ring-brand/40"
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-1 top-1 flex h-9 w-10 items-center justify-center rounded bg-brand text-ink hover:bg-brand-600"
        >
          <FiSearch className="h-4 w-4" />
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-md border border-neutral-200 bg-white py-1 shadow-xl">
          {suggestions.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => pick(p.id)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface"
              >
                <img src={p.imageUrl} alt="" className="h-10 w-10 shrink-0 rounded bg-surface object-contain" />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-sm font-medium text-ink">{p.name}</span>
                  <span className="text-xs text-neutral-500">{p.categoryName}</span>
                </span>
                <span className="text-sm font-semibold text-ink">{formatPrice(p.price)}</span>
              </button>
            </li>
          ))}
          <li className="border-t border-neutral-100">
            <button type="button" onClick={submit} className="w-full px-3 py-2.5 text-left text-sm font-semibold text-ink hover:bg-surface">
              See all results for “{query.trim()}”
            </button>
          </li>
        </ul>
      )}
    </div>
  );
};

const CountBadge = ({ count }) =>
  count > 0 ? (
    <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-ink">
      {count > 99 ? "99+" : count}
    </span>
  ) : null;

const AccountMenu = ({ user, onLogout }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!user) {
    return (
      <Link to="/login" className="flex items-center gap-2 text-white hover:text-brand">
        <FiUser className="h-5 w-5" />
        <span className="hidden text-left leading-tight lg:block">
          <span className="block text-[11px] text-neutral-400">Hello, sign in</span>
          <span className="block text-sm font-semibold">Account</span>
        </span>
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-white hover:text-brand"
        aria-expanded={open}
      >
        <FiUser className="h-5 w-5" />
        <span className="hidden text-left leading-tight lg:block">
          <span className="block max-w-28 truncate text-[11px] text-neutral-400">Hi, {displayName(user)}</span>
          <span className="block text-sm font-semibold">Account</span>
        </span>
      </button>
      {open && (
        <div onClick={(e) => e.target.closest("a, button") && setOpen(false)} className="absolute right-0 top-10 z-50 w-56 rounded-md border border-neutral-200 bg-white py-1.5 text-sm text-ink shadow-xl">
          <Link to="/profile" className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface">
            <FiUser className="h-4 w-4 text-neutral-500" /> My account
          </Link>
          <Link to="/profile#orders" className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface">
            <FiPackage className="h-4 w-4 text-neutral-500" /> Orders
          </Link>
          <Link to="/wishlist" className="flex items-center gap-2.5 px-4 py-2 hover:bg-surface">
            <FiHeart className="h-4 w-4 text-neutral-500" /> Wishlist
          </Link>
          <div className="my-1 border-t border-neutral-100" />
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-2.5 px-4 py-2 text-left hover:bg-surface">
            <FiLogOut className="h-4 w-4 text-neutral-500" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};

const Header = () => {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { wishlist } = useWishlist();
  const { products, categories } = useCatalog();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const activeCategory = new URLSearchParams(location.search).get("category");
  const navLinkClass = (active) =>
    `relative flex h-11 items-center whitespace-nowrap text-[13px] font-semibold uppercase tracking-wide transition-colors ${
      active ? "text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand" : "text-neutral-600 hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement bar */}
      <div className="bg-brand text-ink">
        <p className="container-x py-1.5 text-center text-xs font-semibold sm:text-[13px]">
          Free delivery on every order <span className="mx-2 opacity-40">|</span>
          <span className="hidden sm:inline">Cash on delivery available <span className="mx-2 opacity-40">|</span></span>
          100% authentic products
        </p>
      </div>

      {/* Main bar */}
      <div className="bg-ink">
        <div className="container-x flex h-16 items-center gap-4 lg:gap-8">
          <button
            type="button"
            className="-ml-1 p-1 text-white lg:hidden"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
          >
            <FiMenu className="h-6 w-6" />
          </button>

          <Logo />

          <div className="hidden flex-1 md:block md:max-w-2xl">
            <SearchBox products={products} />
          </div>

          <nav className="ml-auto flex items-center gap-5 sm:gap-6" aria-label="Account">
            <AccountMenu user={user} onLogout={handleLogout} />

            {user && <NotificationBell scope="customer" tone="dark" />}

            <Link to="/wishlist" className="relative text-white hover:text-brand" aria-label={`Wishlist, ${wishlist.length} items`}>
              <FiHeart className="h-5 w-5" />
              <CountBadge count={wishlist.length} />
            </Link>

            <Link to="/cart" className="flex items-center gap-2 text-white hover:text-brand" aria-label={`Cart, ${itemCount} items`}>
              <span className="relative">
                <FiShoppingBag className="h-5 w-5" />
                <CountBadge count={itemCount} />
              </span>
              <span className="hidden text-sm font-semibold lg:block">Cart</span>
            </Link>
          </nav>
        </div>

        <div className="container-x pb-3 md:hidden">
          <SearchBox products={products} />
        </div>
      </div>

      {/* Category bar */}
      <div className="hidden border-b border-neutral-200 bg-white lg:block">
        <nav className="container-x flex items-center gap-7 overflow-x-auto" aria-label="Shop by category">
          <NavLink to="/products" end className={() => navLinkClass(location.pathname === "/products" && !activeCategory && !location.search.includes("search"))}>
            Shop all
          </NavLink>
          {categories.map((c) => (
            <Link key={c.id} to={categoryUrl(c.name)} className={navLinkClass(activeCategory === c.name)}>
              {c.name}
            </Link>
          ))}
          <span className="ml-auto flex items-center gap-7">
            <NavLink to="/about" className={({ isActive }) => navLinkClass(isActive)}>
              About
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => navLinkClass(isActive)}>
              Help & contact
            </NavLink>
          </span>
        </nav>
      </div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <div onClick={(e) => e.target.closest("a") && setDrawerOpen(false)} className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-white">
            <div className="flex h-16 items-center justify-between bg-ink px-4">
              <Logo />
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-1 text-white" aria-label="Close menu">
                <FiX className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="border-b border-neutral-200 px-4 py-4">
                {user ? (
                  <p className="text-sm">
                    Signed in as <span className="font-semibold">{displayName(user)}</span>
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/login" className="btn btn-dark btn-sm">Sign in</Link>
                    <Link to="/signin" className="btn btn-outline btn-sm">Create account</Link>
                  </div>
                )}
              </div>

              <p className="eyebrow px-4 pb-1 pt-5">Shop by category</p>
              <ul className="pb-2">
                <li><Link to="/products" className="block px-4 py-2.5 text-[15px] font-medium hover:bg-surface">Shop all</Link></li>
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link to={categoryUrl(c.name)} className="block px-4 py-2.5 text-[15px] font-medium hover:bg-surface">{c.name}</Link>
                  </li>
                ))}
              </ul>

              <p className="eyebrow border-t border-neutral-200 px-4 pb-1 pt-5">My account</p>
              <ul className="pb-4">
                <li><Link to="/profile" className="block px-4 py-2.5 text-[15px] hover:bg-surface">Profile & orders</Link></li>
                <li><Link to="/wishlist" className="block px-4 py-2.5 text-[15px] hover:bg-surface">Wishlist</Link></li>
                <li><Link to="/cart" className="block px-4 py-2.5 text-[15px] hover:bg-surface">Cart</Link></li>
                <li><Link to="/about" className="block px-4 py-2.5 text-[15px] hover:bg-surface">About us</Link></li>
                <li><Link to="/contact" className="block px-4 py-2.5 text-[15px] hover:bg-surface">Help & contact</Link></li>
                {user && (
                  <li>
                    <button type="button" onClick={handleLogout} className="block w-full px-4 py-2.5 text-left text-[15px] text-red-600 hover:bg-surface">
                      Sign out
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
