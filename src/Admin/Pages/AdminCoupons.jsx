import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { FiEdit2, FiPlus, FiRefreshCw, FiTag, FiTrash2 } from "react-icons/fi";

import api from "../../Services/api";
import { useCatalog } from "../../hooks/useCatalog";
import { apiError, couponConditions, couponHeadline, formatDate, formatPrice } from "../../utils/format";
import { Spinner } from "../../Components/ui";
import { AdminHeader, EmptyRow, Modal, Panel, SearchInput, Table } from "../AdminUI";

const STATES = ["All", "Active", "Scheduled", "Expired", "Used up", "Inactive"];

const STATE_STYLES = {
  Active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Scheduled: "bg-sky-50 text-sky-800 border-sky-200",
  Expired: "bg-neutral-100 text-neutral-600 border-neutral-200",
  "Used up": "bg-amber-50 text-amber-800 border-amber-200",
  Inactive: "bg-red-50 text-red-700 border-red-200",
};

const EMPTY = {
  code: "",
  description: "",
  discountType: "Percentage",
  discountValue: "",
  maxDiscount: "",
  minOrderAmount: "",
  scope: "All",
  productIds: [],
  categoryIds: [],
  startsAt: "",
  expiresAt: "",
  usageLimit: "",
  perUserLimit: "1",
  firstOrderOnly: false,
  showInCheckout: true,
  isActive: true,
};

// yyyy-mm-dd (local) <-> ISO
const toDateInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const startOfDay = (v) => (v ? new Date(`${v}T00:00:00`).toISOString() : null);
const endOfDay = (v) => (v ? new Date(`${v}T23:59:59`).toISOString() : null);
const numOrNull = (v) => (v === "" || v === null || v === undefined ? null : Number(v));

const randomCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "FIT" + Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-emerald-600" : "bg-neutral-300"}`}
  >
    <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
  </button>
);

const Section = ({ title, hint, children }) => (
  <fieldset className="border-t border-neutral-200 pt-5 first:border-0 first:pt-0">
    <legend className="sr-only">{title}</legend>
    <p className="text-sm font-semibold text-ink">{title}</p>
    {hint && <p className="mt-0.5 text-xs text-neutral-500">{hint}</p>}
    <div className="mt-3">{children}</div>
  </fieldset>
);

const Check = ({ checked, onChange, children }) => (
  <label className="flex cursor-pointer items-start gap-2.5 text-sm">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-ink" />
    <span>{children}</span>
  </label>
);

const CouponForm = ({ initial, onSaved, onCancel }) => {
  const { products, categories } = useCatalog();
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [productQuery, setProductQuery] = useState("");

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const toggleId = (key, id) =>
    set({ [key]: form[key].includes(id) ? form[key].filter((x) => x !== id) : [...form[key], id] });

  const shownProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products;
  }, [products, productQuery]);

  const preview = form.discountValue
    ? couponHeadline({ discountType: form.discountType, discountValue: form.discountValue, maxDiscount: numOrNull(form.maxDiscount) })
    : null;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      maxDiscount: form.discountType === "Percentage" ? numOrNull(form.maxDiscount) : null,
      minOrderAmount: numOrNull(form.minOrderAmount),
      scope: form.scope,
      productIds: form.scope === "Product" ? form.productIds : [],
      categoryIds: form.scope === "Category" ? form.categoryIds : [],
      startsAt: startOfDay(form.startsAt),
      expiresAt: endOfDay(form.expiresAt),
      usageLimit: numOrNull(form.usageLimit),
      perUserLimit: numOrNull(form.perUserLimit),
      firstOrderOnly: form.firstOrderOnly,
      showInCheckout: form.showInCheckout,
      isActive: form.isActive,
    };

    if (!payload.code) return setError("Enter a coupon code");
    if (!(payload.discountValue > 0)) return setError("Enter a discount greater than 0");
    if (payload.discountType === "Percentage" && payload.discountValue > 100) return setError("A percentage can't be more than 100");
    if (payload.scope === "Product" && !payload.productIds.length) return setError("Choose at least one product");
    if (payload.scope === "Category" && !payload.categoryIds.length) return setError("Choose at least one category");
    if (form.startsAt && form.expiresAt && form.expiresAt < form.startsAt) return setError("End date must be on or after the start date");

    setSaving(true);
    try {
      const res = initial.id
        ? await api.put(`/admin/coupons/${initial.id}`, payload)
        : await api.post("/admin/coupons", payload);
      toast.success(initial.id ? "Coupon updated" : `Coupon ${res.data.data.code} created`);
      onSaved(res.data.data);
    } catch (err) {
      setError(apiError(err, "Couldn't save the coupon"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Section title="Code">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-code" className="field-label">Coupon code</label>
            <div className="flex gap-2">
              <input
                id="c-code"
                value={form.code}
                onChange={(e) => set({ code: e.target.value.toUpperCase().replace(/\s/g, "") })}
                maxLength={30}
                placeholder="e.g. WELCOME10"
                className="field font-mono uppercase"
              />
              <button type="button" onClick={() => set({ code: randomCode() })} className="btn btn-outline shrink-0" title="Generate a random code">
                <FiRefreshCw className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-neutral-500">Letters, numbers, - and _ (3–30)</p>
          </div>
          <div>
            <label htmlFor="c-desc" className="field-label">Description <span className="font-normal text-neutral-400">(shown to customers)</span></label>
            <input
              id="c-desc"
              value={form.description}
              onChange={(e) => set({ description: e.target.value })}
              maxLength={200}
              placeholder="e.g. 10% off your first order"
              className="field"
            />
          </div>
        </div>
      </Section>

      <Section title="Discount" hint={preview ? `Customers see: ${preview}` : undefined}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <span className="field-label">Type</span>
            <div className="grid grid-cols-2 overflow-hidden rounded-md border border-neutral-300">
              {[
                ["Percentage", "% off"],
                ["Fixed", "₹ off"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => set({ discountType: value })}
                  aria-pressed={form.discountType === value}
                  className={`h-10 text-sm font-semibold ${form.discountType === value ? "bg-ink text-white" : "bg-white text-neutral-700 hover:bg-neutral-50"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="c-value" className="field-label">{form.discountType === "Percentage" ? "Percent off" : "Amount off (₹)"}</label>
            <input
              id="c-value"
              type="number"
              min="1"
              max={form.discountType === "Percentage" ? 100 : undefined}
              value={form.discountValue}
              onChange={(e) => set({ discountValue: e.target.value })}
              className="field"
            />
          </div>
          {form.discountType === "Percentage" && (
            <div>
              <label htmlFor="c-max" className="field-label">Max discount (₹) <span className="font-normal text-neutral-400">(optional)</span></label>
              <input id="c-max" type="number" min="1" value={form.maxDiscount} onChange={(e) => set({ maxDiscount: e.target.value })} placeholder="No cap" className="field" />
            </div>
          )}
        </div>
      </Section>

      <Section title="Applies to" hint="The discount is calculated on the matching items only.">
        <div className="flex flex-wrap gap-2">
          {[
            ["All", "All products"],
            ["Category", "Specific categories"],
            ["Product", "Specific products"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => set({ scope: value })}
              aria-pressed={form.scope === value}
              className={`btn btn-sm ${form.scope === value ? "btn-dark" : "btn-outline"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {form.scope === "Category" && (
          <div className="mt-3 grid gap-2 rounded-md border border-neutral-200 p-3 sm:grid-cols-2">
            {categories.map((c) => (
              <Check key={c.id} checked={form.categoryIds.includes(c.id)} onChange={() => toggleId("categoryIds", c.id)}>
                {c.name}
              </Check>
            ))}
          </div>
        )}

        {form.scope === "Product" && (
          <div className="mt-3 rounded-md border border-neutral-200">
            <div className="flex items-center justify-between gap-3 border-b border-neutral-200 p-2">
              <input
                type="search"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Search products"
                className="field h-9 text-sm"
              />
              <span className="shrink-0 text-xs text-neutral-500">{form.productIds.length} selected</span>
            </div>
            <div className="max-h-52 space-y-2 overflow-y-auto p-3">
              {shownProducts.map((p) => (
                <Check key={p.id} checked={form.productIds.includes(p.id)} onChange={() => toggleId("productIds", p.id)}>
                  {p.name} <span className="text-neutral-400">· {formatPrice(p.price)}</span>
                </Check>
              ))}
              {shownProducts.length === 0 && <p className="text-sm text-neutral-500">No products match.</p>}
            </div>
          </div>
        )}
      </Section>

      <Section title="Rules" hint="Leave a field empty for no limit.">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="c-min" className="field-label">Minimum order (₹)</label>
            <input id="c-min" type="number" min="0" value={form.minOrderAmount} onChange={(e) => set({ minOrderAmount: e.target.value })} placeholder="None" className="field" />
          </div>
          <div>
            <label htmlFor="c-limit" className="field-label">Total uses</label>
            <input id="c-limit" type="number" min="1" value={form.usageLimit} onChange={(e) => set({ usageLimit: e.target.value })} placeholder="Unlimited" className="field" />
          </div>
          <div>
            <label htmlFor="c-per" className="field-label">Uses per customer</label>
            <input id="c-per" type="number" min="1" value={form.perUserLimit} onChange={(e) => set({ perUserLimit: e.target.value })} placeholder="Unlimited" className="field" />
          </div>
        </div>
        <div className="mt-4">
          <Check checked={form.firstOrderOnly} onChange={(v) => set({ firstOrderOnly: v })}>
            First order only <span className="text-neutral-500">(customers with no earlier orders)</span>
          </Check>
        </div>
      </Section>

      <Section title="Valid dates" hint="Leave empty to start now and never expire.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-start" className="field-label">Starts on</label>
            <input id="c-start" type="date" value={form.startsAt} onChange={(e) => set({ startsAt: e.target.value })} className="field" />
          </div>
          <div>
            <label htmlFor="c-end" className="field-label">Ends on (end of day)</label>
            <input id="c-end" type="date" value={form.expiresAt} min={form.startsAt || undefined} onChange={(e) => set({ expiresAt: e.target.value })} className="field" />
          </div>
        </div>
      </Section>

      <Section title="Visibility">
        <div className="space-y-3">
          <Check checked={form.isActive} onChange={(v) => set({ isActive: v })}>
            Active <span className="text-neutral-500">(customers can use it)</span>
          </Check>
          <Check checked={form.showInCheckout} onChange={(v) => set({ showInCheckout: v })}>
            List under "Available offers" at checkout <span className="text-neutral-500">(otherwise customers need the code)</span>
          </Check>
        </div>
      </Section>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" disabled={saving} className="btn btn-dark">
          {saving && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />}
          {initial.id ? "Save changes" : "Create coupon"}
        </button>
      </div>
    </form>
  );
};

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState("All");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    api
      .get("/admin/coupons")
      .then((res) => setCoupons(res.data.data || []))
      .catch((err) => toast.error(apiError(err, "Couldn't load coupons")))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);
  const closeModal = useCallback(() => setEditing(null), []);

  const counts = useMemo(() => {
    const c = { All: coupons.length };
    coupons.forEach((x) => (c[x.state] = (c[x.state] || 0) + 1));
    return c;
  }, [coupons]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coupons.filter(
      (c) =>
        (state === "All" || c.state === state) &&
        (!q || c.code.toLowerCase().includes(q) || (c.description || "").toLowerCase().includes(q))
    );
  }, [coupons, state, query]);

  const openNew = () => setEditing({ ...EMPTY });
  const openEdit = (c) =>
    setEditing({
      id: c.id,
      code: c.code,
      description: c.description || "",
      discountType: c.discountType,
      discountValue: String(c.discountValue),
      maxDiscount: c.maxDiscount ?? "",
      minOrderAmount: c.minOrderAmount ?? "",
      scope: c.scope,
      productIds: c.products.map((p) => p.id),
      categoryIds: c.categories.map((x) => x.id),
      startsAt: toDateInput(c.startsAt),
      expiresAt: toDateInput(c.expiresAt),
      usageLimit: c.usageLimit ?? "",
      perUserLimit: c.perUserLimit ?? "",
      firstOrderOnly: c.firstOrderOnly,
      showInCheckout: c.showInCheckout,
      isActive: c.isActive,
    });

  const setActive = async (c, isActive) => {
    try {
      await api.put(`/admin/coupons/${c.id}/status`, { isActive });
      toast.success(`${c.code} ${isActive ? "activated" : "deactivated"}`);
      reload();
    } catch (err) {
      toast.error(apiError(err, "Couldn't update the coupon"));
    }
  };

  const remove = async (c) => {
    const note = c.timesUsed ? ` It was used on ${c.timesUsed} order${c.timesUsed > 1 ? "s" : ""}; those orders keep their discount.` : "";
    if (!window.confirm(`Delete coupon ${c.code}? This can't be undone.${note} To stop it temporarily, deactivate it instead.`)) return;
    try {
      await api.delete(`/admin/coupons/${c.id}`);
      toast.success(`${c.code} deleted`);
      setCoupons((prev) => prev.filter((x) => x.id !== c.id));
    } catch (err) {
      toast.error(apiError(err, "Couldn't delete the coupon"));
    }
  };

  return (
    <>
      <AdminHeader
        title="Coupons"
        subtitle="Create discount codes and control when and how they apply"
        action={
          <button type="button" onClick={openNew} className="btn btn-dark">
            <FiPlus className="h-4 w-4" /> Create coupon
          </button>
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-4">
          <div className="flex flex-wrap gap-1.5">
            {STATES.map((s) => (
              <button key={s} type="button" onClick={() => setState(s)} className={`btn btn-sm ${state === s ? "btn-dark" : "btn-outline"}`}>
                {s} <span className="opacity-60">{counts[s] || 0}</span>
              </button>
            ))}
          </div>
          <SearchInput value={query} onChange={setQuery} placeholder="Search code or description" />
        </div>

        <Table head={["Code", "Discount", "Applies to", "Usage", "Valid", "Active", { label: "", align: "right" }]} minWidth={980}>
          {loading ? (
            <EmptyRow colSpan={7}>Loading…</EmptyRow>
          ) : visible.length === 0 ? (
            <EmptyRow colSpan={7}>
              {coupons.length ? "No coupons match these filters." : (
                <span className="inline-flex flex-col items-center gap-2">
                  <FiTag className="h-6 w-6 text-neutral-400" />
                  No coupons yet. Create one to offer discounts at checkout.
                </span>
              )}
            </EmptyRow>
          ) : (
            visible.map((c) => {
              const targets = c.scope === "Product" ? c.products.map((p) => p.name) : c.categories.map((x) => x.name);
              const rules = couponConditions({ ...c, scope: "All" });
              return (
                <tr key={c.id} className="align-top hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <p className="inline-block rounded bg-brand px-1.5 py-0.5 font-mono text-xs font-bold tracking-wide">{c.code}</p>
                    {c.description && <p className="mt-1 max-w-52 text-xs text-neutral-500">{c.description}</p>}
                    <span className={`mt-1.5 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATE_STYLES[c.state] || ""}`}>{c.state}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{couponHeadline(c)}</p>
                    {rules && <p className="mt-0.5 max-w-48 text-xs text-neutral-500">{rules}</p>}
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {c.perUserLimit ? `${c.perUserLimit} use${c.perUserLimit > 1 ? "s" : ""} per customer` : "Unlimited per customer"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {c.scope === "All" ? (
                      <span className="text-neutral-600">All products</span>
                    ) : (
                      <>
                        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{c.scope === "Product" ? "Products" : "Categories"}</p>
                        <p className="mt-0.5 max-w-52 text-neutral-700">
                          {targets.slice(0, 3).join(", ")}
                          {targets.length > 3 && ` +${targets.length - 3} more`}
                        </p>
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">
                      {c.timesUsed}
                      <span className="font-normal text-neutral-500">{c.usageLimit ? ` / ${c.usageLimit}` : " used"}</span>
                    </p>
                    {c.totalDiscountGiven > 0 && <p className="text-xs text-neutral-500">{formatPrice(c.totalDiscountGiven)} given</p>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-neutral-600">
                    <p>From {c.startsAt ? formatDate(c.startsAt) : "now"}</p>
                    <p>{c.expiresAt ? `Until ${formatDate(c.expiresAt)}` : "No end date"}</p>
                    {c.showInCheckout ? <p className="mt-1 text-emerald-700">Listed at checkout</p> : <p className="mt-1">Code only</p>}
                  </td>
                  <td className="px-4 py-3">
                    <Toggle checked={c.isActive} onChange={(v) => setActive(c, v)} label={`${c.isActive ? "Deactivate" : "Activate"} ${c.code}`} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => openEdit(c)} className="btn btn-sm btn-ghost" aria-label={`Edit ${c.code}`}>
                        <FiEdit2 className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => remove(c)} className="btn btn-sm btn-ghost text-red-600" aria-label={`Delete ${c.code}`}>
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </Table>
      </Panel>

      {editing && (
        <Modal title={editing.id ? `Edit ${editing.code}` : "Create coupon"} onClose={closeModal} width="max-w-2xl">
          <CouponForm
            key={editing.id || "new"}
            initial={editing}
            onCancel={closeModal}
            onSaved={() => {
              closeModal();
              reload();
            }}
          />
        </Modal>
      )}
    </>
  );
};

export default AdminCoupons;
