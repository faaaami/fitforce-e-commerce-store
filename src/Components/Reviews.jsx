import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FiEdit2, FiMessageSquare, FiTrash2 } from "react-icons/fi";

import api from "../Services/api";
import { useAuth } from "../Contexts/AuthContext";
import { useAuthGate } from "../hooks/useAuthGate";
import { apiError, formatDate } from "../utils/format";
import { StarInput, StarRating } from "./Stars";
import { Spinner } from "./ui";

const PAGE = 5;

const SORTS = [
  { value: "recent", label: "Most recent" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
];

const ReviewForm = ({ productId, existing, onSaved, onCancel }) => {
  const [rating, setRating] = useState(existing?.rating || 0);
  const [title, setTitle] = useState(existing?.title || "");
  const [comment, setComment] = useState(existing?.comment || "");
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    if (!rating) return;
    setSaving(true);
    try {
      await api.post(`/product/${productId}/reviews`, { rating, title: title.trim(), comment: comment.trim() });
      toast.success(existing ? "Review updated" : "Thanks for your review");
      onSaved();
    } catch (err) {
      toast.error(apiError(err, "Couldn't save your review"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-lg border border-neutral-200 bg-white p-5" noValidate>
      <h3 className="text-base font-semibold text-ink">{existing ? "Edit your review" : "Write a review"}</h3>

      <div className="mt-4">
        <p className="field-label">Your rating</p>
        <StarInput value={rating} onChange={setRating} invalid={tried && !rating} />
        {tried && !rating && <p className="field-error">Choose a star rating</p>}
      </div>

      <div className="mt-4">
        <label htmlFor="review-title" className="field-label">
          Headline <span className="font-normal text-neutral-400">(optional)</span>
        </label>
        <input
          id="review-title"
          className="field"
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What's most important to know?"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="review-comment" className="field-label">
          Review <span className="font-normal text-neutral-400">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          className="field min-h-28 py-2.5"
          maxLength={2000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Taste, mixability, results, value for money…"
        />
        <p className="mt-1 text-right text-xs text-neutral-400">{comment.length}/2000</p>
      </div>

      <div className="mt-2 flex gap-2">
        <button type="submit" disabled={saving} className="btn btn-dark">
          {saving && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />}
          {existing ? "Save changes" : "Submit review"}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-ghost">
          Cancel
        </button>
      </div>
    </form>
  );
};

const ReviewItem = ({ review, onEdit, onDelete }) => (
  <li className="border-b border-neutral-200 py-5 last:border-0">
    <div className="flex items-start justify-between gap-3">
      <div>
        <StarRating value={review.rating} />
        {review.title && <p className="mt-1.5 font-semibold text-ink">{review.title}</p>}
      </div>
      {review.isMine && (
        <div className="flex shrink-0 gap-1">
          <button type="button" onClick={onEdit} className="btn btn-sm btn-ghost" aria-label="Edit your review">
            <FiEdit2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={onDelete} className="btn btn-sm btn-ghost text-red-600" aria-label="Delete your review">
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
    {review.comment && <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-neutral-700">{review.comment}</p>}
    <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-neutral-500">
      <span className="font-medium text-neutral-700">{review.authorName}</span>
      <span aria-hidden="true">·</span>
      <span>{formatDate(review.createdAt)}</span>
      <span aria-hidden="true">·</span>
      <span className="font-medium text-emerald-700">Verified buyer</span>
      {review.isMine && <span className="badge bg-brand-50 text-ink">Your review</span>}
    </p>
  </li>
);

const Reviews = ({ productId, onSummaryChange }) => {
  const { user } = useAuth();
  const requireAuth = useAuthGate();

  const [data, setData] = useState(null);
  const [sort, setSort] = useState("recent");
  const [stars, setStars] = useState(0); // 0 = all
  const [shown, setShown] = useState(PAGE);
  const [writing, setWriting] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);
  const load = () => setReloadKey((k) => k + 1);
  const userKey = user?.email || "";

  // Fetch when the product, sort order or signed-in user changes, or after a review is saved.
  useEffect(() => {
    let alive = true;
    api
      .get(`/product/${productId}/reviews`, { params: { sort } })
      .then((res) => {
        if (!alive) return;
        const d = res.data.data;
        setData(d);
        onSummaryChange?.({ averageRating: d.averageRating, reviewCount: d.reviewCount });
      })
      .catch(() => {
        if (alive) setData((prev) => prev || { averageRating: 0, reviewCount: 0, breakdown: [0, 0, 0, 0, 0], reviews: [] });
      });
    return () => {
      alive = false;
    };
  }, [productId, sort, userKey, reloadKey, onSummaryChange]);

  const startWriting = () => {
    if (!requireAuth("Sign in to write a review")) return;
    setWriting(true);
  };

  const deleteMine = async () => {
    if (!data?.myReview || !window.confirm("Delete your review?")) return;
    try {
      await api.delete(`/reviews/${data.myReview.id}`);
      toast.success("Review deleted");
      setWriting(false);
      load();
    } catch (err) {
      toast.error(apiError(err, "Couldn't delete your review"));
    }
  };

  if (!data) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

  const { averageRating, reviewCount, breakdown, reviews, canReview, myReview } = data;
  const filtered = stars ? reviews.filter((r) => r.rating === stars) : reviews;
  const visible = filtered.slice(0, shown);

  let writeBox = null;
  if (writing) {
    writeBox = (
      <ReviewForm
        productId={productId}
        existing={myReview}
        onCancel={() => setWriting(false)}
        onSaved={() => {
          setWriting(false);
          load();
        }}
      />
    );
  } else if (!user) {
    writeBox = (
      <button type="button" onClick={startWriting} className="btn btn-outline w-full">
        Sign in to write a review
      </button>
    );
  } else if (myReview) {
    writeBox = (
      <button type="button" onClick={startWriting} className="btn btn-outline w-full">
        <FiEdit2 className="h-4 w-4" /> Edit your review
      </button>
    );
  } else if (canReview) {
    writeBox = (
      <button type="button" onClick={startWriting} className="btn btn-dark w-full">
        Write a review
      </button>
    );
  } else {
    writeBox = (
      <p className="rounded-md bg-surface px-4 py-3 text-sm text-neutral-600">
        You can review this product once you've ordered it.
      </p>
    );
  }

  return (
    <section id="reviews" className="mt-16 scroll-mt-36">
      <h2 className="heading-display text-3xl sm:text-4xl">Ratings & reviews</h2>

      <div className="mt-6 grid gap-10 lg:grid-cols-[320px_1fr]">
        {/* Summary */}
        <div>
          <div className="flex items-center gap-4">
            <p className="text-5xl font-bold text-ink">{reviewCount ? Number(averageRating).toFixed(1) : "–"}</p>
            <div>
              <StarRating value={averageRating} size="h-5 w-5" />
              <p className="mt-1 text-sm text-neutral-500">
                {reviewCount ? `Based on ${reviewCount} review${reviewCount > 1 ? "s" : ""}` : "No reviews yet"}
              </p>
            </div>
          </div>

          {reviewCount > 0 && (
            <ul className="mt-5 space-y-1.5">
              {[5, 4, 3, 2, 1].map((n) => {
                const count = breakdown[n - 1];
                const pct = reviewCount ? (count / reviewCount) * 100 : 0;
                const active = stars === n;
                return (
                  <li key={n}>
                    <button
                      type="button"
                      disabled={!count}
                      onClick={() => {
                        setStars(active ? 0 : n);
                        setShown(PAGE);
                      }}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-3 rounded px-1.5 py-1 text-sm transition-colors enabled:hover:bg-surface disabled:cursor-default ${
                        active ? "bg-brand-50" : ""
                      }`}
                    >
                      <span className="w-10 shrink-0 text-left text-neutral-600">{n} star</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200">
                        <span className="block h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="w-8 shrink-0 text-right tabular-nums text-neutral-500">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-6">{writeBox}</div>
        </div>

        {/* List */}
        <div>
          {reviewCount === 0 ? (
            <div className="flex flex-col items-center rounded-lg border border-dashed border-neutral-300 px-6 py-12 text-center">
              <FiMessageSquare className="h-7 w-7 text-neutral-400" />
              <p className="mt-3 font-semibold text-ink">Be the first to review this product</p>
              <p className="mt-1 max-w-sm text-sm text-neutral-500">
                Bought it? Tell other customers about the taste, mixability and results.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-3">
                <p className="text-sm text-neutral-600">
                  {stars ? (
                    <>
                      Showing {filtered.length} {stars}-star review{filtered.length !== 1 ? "s" : ""} ·{" "}
                      <button type="button" className="link" onClick={() => setStars(0)}>
                        Show all
                      </button>
                    </>
                  ) : (
                    `${reviewCount} review${reviewCount > 1 ? "s" : ""}`
                  )}
                </p>
                <label className="flex items-center gap-2 text-sm text-neutral-600">
                  Sort by
                  <select
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setShown(PAGE);
                    }}
                    className="field h-9 w-auto py-0 text-sm"
                  >
                    {SORTS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <ul>
                {visible.map((r) => (
                  <ReviewItem key={r.id} review={r} onEdit={() => setWriting(true)} onDelete={deleteMine} />
                ))}
              </ul>

              {filtered.length > shown && (
                <button type="button" onClick={() => setShown((s) => s + PAGE)} className="btn btn-outline mt-2">
                  Show more reviews
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Reviews;
