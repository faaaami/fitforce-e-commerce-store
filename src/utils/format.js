const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatPrice = (value) => inr.format(Number(value) || 0);

export const formatDate = (value, withTime = false) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });

export const shortId = (id = "") => String(id).slice(0, 8).toUpperCase();

/** Reads the readable message from an API error (backend uses Message or message). */
export const apiError = (err, fallback = "Something went wrong. Please try again.") => {
  const data = err?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  return data?.Message || data?.message || data?.title || fallback;
};

export const stockInfo = (stock) => {
  if (stock === undefined || stock === null) return null;
  if (stock <= 0) return { label: "Out of stock", tone: "text-red-600", available: false };
  if (stock <= 10) return { label: `Only ${stock} left`, tone: "text-amber-700", available: true };
  return { label: "In stock", tone: "text-emerald-700", available: true };
};

// "10% off up to ₹500" / "₹200 off"
export const couponHeadline = (c) =>
  c.discountType === "Percentage"
    ? `${Number(c.discountValue)}% off${c.maxDiscount ? ` up to ${formatPrice(c.maxDiscount)}` : ""}`
    : `${formatPrice(c.discountValue)} off`;

// Conditions such as "on orders above ₹999 · on Creatine · first order only"
export const couponConditions = (c, targetNames = []) => {
  const parts = [];
  if (c.minOrderAmount) parts.push(`on orders of ${formatPrice(c.minOrderAmount)} or more`);
  if (c.scope !== "All" && targetNames.length) {
    const names = targetNames.length > 2 ? `${targetNames.slice(0, 2).join(", ")} +${targetNames.length - 2} more` : targetNames.join(" & ");
    parts.push(`on ${names}`);
  }
  if (c.firstOrderOnly) parts.push("first order only");
  return parts.join(" · ");
};
