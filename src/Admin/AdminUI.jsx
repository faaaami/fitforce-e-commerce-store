import React, { useEffect } from "react";
import { FiX } from "react-icons/fi";

export const AdminHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
      {subtitle && <p className="mt-0.5 text-sm text-neutral-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Panel = ({ children, className = "" }) => (
  <div className={`rounded-lg border border-neutral-200 bg-white ${className}`}>{children}</div>
);

export const Table = ({ head, children, minWidth = 720 }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm" style={{ minWidth }}>
      <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
        <tr>
          {head.map((h, i) => (
            <th key={i} className={`px-4 py-3 ${h?.align === "right" ? "text-right" : ""}`}>
              {h?.label ?? h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-100">{children}</tbody>
    </table>
  </div>
);

export const EmptyRow = ({ colSpan, children }) => (
  <tr>
    <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-neutral-500">
      {children}
    </td>
  </tr>
);

export const Pager = ({ page, total, pageSize, onPage }) => {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 px-4 py-3 text-sm text-neutral-600">
      <p>
        Showing <strong className="text-ink">{from}–{to}</strong> of <strong className="text-ink">{total}</strong>
      </p>
      <div className="flex gap-2">
        <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <button type="button" className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
};

export const Modal = ({ title, onClose, children, width = "max-w-lg" }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative max-h-[90vh] w-full overflow-y-auto rounded-lg bg-white shadow-2xl ${width}`}>
        <div className="sticky top-0 flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-neutral-500 hover:text-ink" aria-label="Close">
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export const SearchInput = ({ value, onChange, placeholder }) => (
  <input
    type="search"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className="field h-10 w-full sm:w-72"
  />
);

export const StatTile = ({ label, value, icon: Icon, accent = false }) => (
  <div className={`flex items-center justify-between rounded-lg border p-5 ${accent ? "border-ink bg-ink text-white" : "border-neutral-200 bg-white"}`}>
    <div>
      <p className={`text-xs font-semibold uppercase tracking-wide ${accent ? "text-neutral-400" : "text-neutral-500"}`}>{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
    </div>
    {Icon && (
      <span className={`flex h-10 w-10 items-center justify-center rounded-full ${accent ? "bg-brand text-ink" : "bg-brand-50 text-ink"}`}>
        <Icon className="h-5 w-5" />
      </span>
    )}
  </div>
);
