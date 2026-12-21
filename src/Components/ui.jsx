import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight, FiMinus, FiPlus } from "react-icons/fi";

export const Spinner = ({ className = "h-5 w-5" }) => (
  <span
    className={`inline-block animate-spin rounded-full border-2 border-neutral-300 border-t-ink ${className}`}
    aria-hidden="true"
  />
);

export const PageLoader = ({ label = "Loading…" }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-neutral-500">
    <Spinner className="h-7 w-7" />
    {label}
  </div>
);

export const EmptyState = ({ icon: Icon, title, text, action }) => (
  <div className="flex flex-col items-center rounded-lg border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
    {Icon && (
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface text-neutral-500">
        <Icon className="h-6 w-6" />
      </span>
    )}
    <h2 className="text-lg font-semibold">{title}</h2>
    {text && <p className="mt-1 max-w-sm text-sm text-neutral-500">{text}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export const Breadcrumbs = ({ items }) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-neutral-500">
    {items.map((item, i) => (
      <span key={item.label} className="flex items-center gap-1">
        {i > 0 && <FiChevronRight className="h-3.5 w-3.5 text-neutral-400" />}
        {item.to ? (
          <Link to={item.to} className="hover:text-ink">
            {item.label}
          </Link>
        ) : (
          <span className="line-clamp-1 text-neutral-800">{item.label}</span>
        )}
      </span>
    ))}
  </nav>
);

export const QuantityStepper = ({ value, onDecrease, onIncrease, min = 1, max = 99, disabled, size = "md" }) => {
  const box = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  return (
    <div className="inline-flex items-center rounded-md border border-neutral-300 bg-white">
      <button
        type="button"
        onClick={onDecrease}
        disabled={disabled || value <= min}
        className={`${box} flex items-center justify-center text-neutral-700 hover:text-ink disabled:opacity-40`}
        aria-label="Decrease quantity"
      >
        <FiMinus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={disabled || value >= max}
        className={`${box} flex items-center justify-center text-neutral-700 hover:text-ink disabled:opacity-40`}
        aria-label="Increase quantity"
      >
        <FiPlus className="h-4 w-4" />
      </button>
    </div>
  );
};

export const SectionHeader = ({ eyebrow, title, action }) => (
  <div className="mb-6 flex items-end justify-between gap-4">
    <div>
      {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
      <h2 className="heading-display text-3xl sm:text-4xl">{title}</h2>
    </div>
    {action && (
      <Link to={action.to} className="shrink-0 text-sm font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4 hover:decoration-ink">
        {action.label}
      </Link>
    )}
  </div>
);

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  paid: "bg-sky-50 text-sky-800 border-sky-200",
  processing: "bg-sky-50 text-sky-800 border-sky-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

// Words customers see; the admin panel shows the raw status.
const CUSTOMER_LABELS = { Processing: "Confirmed" };

export const StatusBadge = ({ status, customer = false }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
      STATUS_STYLES[String(status).toLowerCase()] || "bg-neutral-100 text-neutral-700 border-neutral-200"
    }`}
  >
    {(customer && CUSTOMER_LABELS[status]) || status}
  </span>
);
