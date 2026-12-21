import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiFilter, FiSearch, FiX } from "react-icons/fi";

import api from "../Services/api";
import { useCatalog } from "../hooks/useCatalog";
import ProductCard from "../Components/ProductCard";
import { Breadcrumbs, EmptyState, PageLoader } from "../Components/ui";

const PAGE_SIZE = 12;

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Customer rating" },
  { value: "name", label: "Name: A to Z" },
];

const PRICE_BANDS = [
  { value: "0-999", label: "Under ₹1,000" },
  { value: "1000-2499", label: "₹1,000 – ₹2,499" },
  { value: "2500-4999", label: "₹2,500 – ₹4,999" },
  { value: "5000-", label: "₹5,000 & above" },
];

const inBand = (price, band) => {
  const [min, max] = band.split("-").map((v) => (v === "" ? undefined : Number(v)));
  return price >= (min ?? 0) && (max === undefined || price <= max);
};

const FilterGroup = ({ title, children }) => (
  <fieldset className="border-b border-neutral-200 py-5 first:pt-0">
    <legend className="mb-3 text-sm font-semibold text-ink">{title}</legend>
    <div className="space-y-2.5">{children}</div>
  </fieldset>
);

const Check = ({ checked, onChange, label, count }) => (
  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700 hover:text-ink">
    <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded border-neutral-400 accent-ink" />
    <span className="flex-1">{label}</span>
    {count !== undefined && <span className="text-xs text-neutral-400">{count}</span>}
  </label>
);

const Products = () => {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const selectedCats = params.get("category") ? params.get("category").split(",") : [];
  const selectedPrices = params.get("price") ? params.get("price").split(",") : [];
  const inStockOnly = params.get("instock") === "1";
  const sort = params.get("sort") || "featured";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const { products: allProducts, categories, loading: catalogLoading, error } = useCatalog();
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Search runs on the server (GET /product?search=); everything else filters the cached catalogue.
  useEffect(() => {
    if (!search) return;
    let alive = true;
    setSearching(true);
    api
      .get("/product", { params: { search } })
      .then((res) => alive && setSearchResults(res.data.data || []))
      .catch((err) => {
        console.error("Search failed", err);
        if (alive) setSearchResults([]);
      })
      .finally(() => alive && setSearching(false));
    return () => {
      alive = false;
    };
  }, [search]);

  const base = search ? searchResults || [] : allProducts;
  const loading = search ? searching || searchResults === null : catalogLoading;

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null || value === "" || (Array.isArray(value) && value.length === 0)) next.delete(key);
      else next.set(key, Array.isArray(value) ? value.join(",") : value);
    });
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };

  const toggleIn = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const filtered = useMemo(() => {
    let list = base.filter(
      (p) =>
        (selectedCats.length === 0 || selectedCats.some((c) => c.toLowerCase() === p.categoryName?.toLowerCase())) &&
        (selectedPrices.length === 0 || selectedPrices.some((b) => inBand(p.price, b))) &&
        (!inStockOnly || p.stock > 0)
    );
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "rating")
      list = [...list].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0));
    else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, params]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const countFor = (name) => base.filter((p) => p.categoryName === name).length;
  const activeFilterCount = selectedCats.length + selectedPrices.length + (inStockOnly ? 1 : 0);

  const title = search
    ? `Results for “${search}”`
    : selectedCats.length === 1
      ? categories.find((c) => c.name.toLowerCase() === selectedCats[0].toLowerCase())?.name || selectedCats[0]
      : "All products";
  const description =
    !search && selectedCats.length === 1
      ? categories.find((c) => c.name.toLowerCase() === selectedCats[0].toLowerCase())?.description
      : null;

  const filters = (
    <div>
      <FilterGroup title="Category">
        {categories.map((c) => (
          <Check
            key={c.id}
            label={c.name}
            count={countFor(c.name)}
            checked={selectedCats.some((s) => s.toLowerCase() === c.name.toLowerCase())}
            onChange={() =>
              update({
                category: selectedCats.some((s) => s.toLowerCase() === c.name.toLowerCase())
                  ? selectedCats.filter((s) => s.toLowerCase() !== c.name.toLowerCase())
                  : [...selectedCats, c.name],
              })
            }
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Price">
        {PRICE_BANDS.map((b) => (
          <Check
            key={b.value}
            label={b.label}
            count={base.filter((p) => inBand(p.price, b.value)).length}
            checked={selectedPrices.includes(b.value)}
            onChange={() => update({ price: toggleIn(selectedPrices, b.value) })}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Availability">
        <Check label="In stock only" checked={inStockOnly} onChange={() => update({ instock: inStockOnly ? null : "1" })} />
      </FilterGroup>
    </div>
  );

  const chips = [
    ...selectedCats.map((c) => ({ label: c, clear: () => update({ category: selectedCats.filter((x) => x !== c) }) })),
    ...selectedPrices.map((b) => ({
      label: PRICE_BANDS.find((x) => x.value === b)?.label || b,
      clear: () => update({ price: selectedPrices.filter((x) => x !== b) }),
    })),
    ...(inStockOnly ? [{ label: "In stock", clear: () => update({ instock: null }) }] : []),
  ];

  return (
    <div className="container-x py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          ...(search
            ? [{ label: "Search" }]
            : selectedCats.length === 1
              ? [{ label: "Shop", to: "/products" }, { label: title }]
              : [{ label: "Shop" }]),
        ]}
      />

      <div className="mt-4 flex flex-col gap-1 border-b border-neutral-200 pb-6">
        <h1 className="heading-display text-4xl sm:text-5xl">{title}</h1>
        {description && <p className="max-w-2xl text-sm text-neutral-600">{description}</p>}
        {!loading && (
          <p className="text-sm text-neutral-500">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-36">{filters}</div>
        </aside>

        <section>
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setFiltersOpen(true)} className="btn btn-outline btn-sm lg:hidden">
              <FiFilter className="h-4 w-4" /> Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>

            <div className="hidden flex-wrap gap-2 lg:flex">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface px-3 text-[13px] font-medium text-ink hover:bg-neutral-200"
                >
                  {chip.label} <FiX className="h-3.5 w-3.5" />
                </button>
              ))}
              {chips.length > 1 && (
                <button type="button" onClick={() => update({ category: null, price: null, instock: null })} className="h-8 px-2 text-[13px] font-medium text-neutral-600 underline underline-offset-4 hover:text-ink">
                  Clear all
                </button>
              )}
            </div>

            <label className="ml-auto flex items-center gap-2 text-sm text-neutral-600">
              Sort by
              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
                className="h-9 rounded-md border border-neutral-300 bg-white px-2.5 text-sm font-medium text-ink outline-none focus:border-ink"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading ? (
            <PageLoader label="Loading products…" />
          ) : error && !search ? (
            <EmptyState icon={FiSearch} title="We couldn't load the store" text="Please check your connection and refresh the page." />
          ) : visible.length === 0 ? (
            <EmptyState
              icon={FiSearch}
              title="No products found"
              text={search ? `Nothing matched “${search}”. Try another word or browse all products.` : "Try removing a filter."}
              action={
                <button type="button" onClick={() => setParams({})} className="btn btn-dark">
                  View all products
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                {visible.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
                  <button type="button" disabled={currentPage === 1} onClick={() => update({ page: currentPage - 1 })} className="btn btn-outline btn-sm">
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => update({ page: n })}
                      aria-current={n === currentPage ? "page" : undefined}
                      className={`h-9 min-w-9 rounded-md text-sm font-semibold ${n === currentPage ? "bg-ink text-white" : "text-neutral-700 hover:bg-surface"}`}
                    >
                      {n}
                    </button>
                  ))}
                  <button type="button" disabled={currentPage === totalPages} onClick={() => update({ page: currentPage + 1 })} className="btn btn-outline btn-sm">
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-black/50" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-white">
            <div className="flex h-14 items-center justify-between border-b border-neutral-200 px-4">
              <p className="font-semibold">Filters</p>
              <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="p-1">
                <FiX className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filters}</div>
            <div className="grid grid-cols-2 gap-2 border-t border-neutral-200 p-4">
              <button type="button" onClick={() => update({ category: null, price: null, instock: null })} className="btn btn-outline">
                Clear
              </button>
              <button type="button" onClick={() => setFiltersOpen(false)} className="btn btn-dark">
                Show {filtered.length}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
