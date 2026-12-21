import React, { useState } from "react";

const STAR_PATH =
  "M12 2.5l2.9 6.06 6.6.8-4.87 4.6 1.24 6.54L12 17.3l-5.87 3.2 1.24-6.54L2.5 9.36l6.6-.8L12 2.5z";

const Star = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d={STAR_PATH} fill="currentColor" />
  </svg>
);

// Read-only stars; supports fractions (e.g. 4.3 fills 86%).
export const StarRating = ({ value = 0, size = "h-4 w-4", className = "" }) => {
  const pct = Math.max(0, Math.min(100, (Number(value) / 5) * 100));
  const row = (tone) =>
    Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${size} shrink-0 ${tone}`} />);

  return (
    <span
      className={`relative inline-flex ${className}`}
      role="img"
      aria-label={`Rated ${Number(value).toFixed(1)} out of 5`}
    >
      <span className="flex">{row("text-neutral-200")}</span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden" style={{ width: `${pct}%` }}>
        {row("text-brand-600")}
      </span>
    </span>
  );
};

const LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

// Clickable 1–5 star picker, keyboard accessible as a radio group.
export const StarInput = ({ value, onChange, invalid }) => {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Your rating" className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}, ${LABELS[n - 1]}`}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            className="p-0.5 transition-transform hover:scale-110"
          >
            <Star className={`h-8 w-8 ${n <= shown ? "text-brand-600" : invalid ? "text-red-200" : "text-neutral-200"}`} />
          </button>
        ))}
      </div>
      <span className="text-sm font-medium text-neutral-600">{shown ? LABELS[shown - 1] : "Tap to rate"}</span>
    </div>
  );
};

// Compact "★ 4.3 (12)" used on product cards and under titles.
export const RatingSummary = ({ rating, count, className = "", size = "h-3.5 w-3.5" }) => {
  if (!count) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs text-neutral-600 ${className}`}>
      <StarRating value={rating} size={size} />
      <span className="font-semibold text-ink">{Number(rating).toFixed(1)}</span>
      <span>({count})</span>
    </span>
  );
};
