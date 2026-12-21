import React, { useEffect, useState } from "react";
import { FiCheckCircle, FiTag, FiX } from "react-icons/fi";

import api from "../Services/api";
import { apiError, couponConditions, couponHeadline, formatDate, formatPrice } from "../utils/format";
import { Spinner } from "./ui";

// Coupon entry and "Available offers" for checkout.
// `applied` is the quote from POST /coupons/validate, or null.
const CouponBox = ({ productId, quantity, subtotal, applied, onApply, onRemove }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [offers, setOffers] = useState([]);
  const [showOffers, setShowOffers] = useState(false);

  useEffect(() => {
    api
      .get("/coupons/offers")
      .then((res) => setOffers(res.data.data || []))
      .catch(() => setOffers([]));
  }, []);

  const apply = async (value) => {
    const c = String(value || "").trim().toUpperCase();
    if (!c) {
      setError("Enter a coupon code");
      return;
    }
    setBusy(c);
    setError("");
    try {
      const payload = { code: c, quantity };
      if (productId) payload.productId = productId;
      const res = await api.post("/coupons/validate", payload);
      onApply(res.data.data);
      setCode("");
      setShowOffers(false);
    } catch (err) {
      setError(apiError(err, "This coupon can't be used"));
    } finally {
      setBusy("");
    }
  };

  if (applied) {
    return (
      <div className="flex items-start justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-3">
        <div className="flex gap-2.5">
          <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <div>
            <p className="text-sm font-semibold text-emerald-900">
              {applied.code} applied
            </p>
            <p className="text-xs text-emerald-800">You save {formatPrice(applied.discount)} on this order</p>
          </div>
        </div>
        <button type="button" onClick={onRemove} className="text-xs font-semibold text-emerald-900 underline underline-offset-2">
          Remove
        </button>
      </div>
    );
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply(code);
        }}
        className="flex gap-2"
      >
        <label htmlFor="coupon-code" className="sr-only">
          Coupon code
        </label>
        <div className="relative flex-1">
          <FiTag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            id="coupon-code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError("");
            }}
            placeholder="Coupon code"
            autoComplete="off"
            className={`field h-10 pl-9 uppercase placeholder:normal-case ${error ? "field-invalid" : ""}`}
          />
        </div>
        <button type="submit" disabled={!!busy} className="btn btn-dark h-10">
          {busy && busy === code.trim().toUpperCase() ? <Spinner className="h-4 w-4 border-neutral-500 border-t-white" /> : "Apply"}
        </button>
      </form>
      {error && <p className="field-error" role="alert">{error}</p>}

      {offers.length > 0 && (
        <div className="mt-3">
          <button type="button" onClick={() => setShowOffers((s) => !s)} className="text-sm font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4">
            {showOffers ? "Hide offers" : `View ${offers.length} available offer${offers.length > 1 ? "s" : ""}`}
          </button>

          {showOffers && (
            <ul className="mt-3 space-y-2">
              {offers.map((o) => {
                const short = o.minOrderAmount && subtotal < o.minOrderAmount ? o.minOrderAmount - subtotal : 0;
                const conditions = couponConditions(o, o.appliesTo);
                return (
                  <li key={o.code} className="rounded-md border border-dashed border-neutral-300 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="inline-block rounded bg-brand px-1.5 py-0.5 font-mono text-xs font-bold tracking-wide text-ink">{o.code}</p>
                        <p className="mt-1.5 text-sm font-semibold">{couponHeadline(o)}</p>
                        {conditions && <p className="text-xs text-neutral-500">{conditions}</p>}
                        {o.description && <p className="mt-1 text-xs text-neutral-600">{o.description}</p>}
                        {o.expiresAt && <p className="mt-1 text-[11px] text-neutral-400">Valid till {formatDate(o.expiresAt)}</p>}
                        {short > 0 && <p className="mt-1 text-xs font-medium text-amber-700">Add {formatPrice(short)} more to use this</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => apply(o.code)}
                        disabled={!!busy || short > 0}
                        className="btn btn-sm btn-outline shrink-0"
                      >
                        {busy === o.code ? <Spinner className="h-3.5 w-3.5" /> : "Apply"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default CouponBox;
