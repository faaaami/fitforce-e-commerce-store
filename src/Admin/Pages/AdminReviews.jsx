import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FiExternalLink, FiTrash2 } from "react-icons/fi";

import api from "../../Services/api";
import { invalidateProducts } from "../../Services/catalog";
import { apiError, formatDate } from "../../utils/format";
import { StarRating } from "../../Components/Stars";
import { AdminHeader, EmptyRow, Pager, Panel, SearchInput, Table } from "../AdminUI";

const PAGE_SIZE = 15;
const FILTERS = [0, 5, 4, 3, 2, 1];

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [stars, setStars] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api
      .get("/admin/reviews")
      .then((res) => setReviews(res.data.data || []))
      .catch((err) => toast.error(apiError(err, "Couldn't load reviews")))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter(
      (r) =>
        (!stars || r.rating === stars) &&
        (!q ||
          [r.productName, r.customerName, r.customerEmail, r.title, r.comment].some((v) =>
            String(v || "").toLowerCase().includes(q)
          ))
    );
  }, [reviews, query, stars]);

  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const handleDelete = async (review) => {
    if (!window.confirm(`Delete this ${review.rating}-star review by ${review.customerName}? This can't be undone.`)) return;
    try {
      await api.delete(`/admin/reviews/${review.id}`);
      setReviews((prev) => prev.filter((r) => r.id !== review.id));
      invalidateProducts();
      toast.success("Review deleted");
    } catch (err) {
      toast.error(apiError(err, "Couldn't delete the review"));
    }
  };

  return (
    <>
      <AdminHeader
        title="Reviews"
        subtitle={
          reviews.length
            ? `${reviews.length} review${reviews.length > 1 ? "s" : ""} · average ${average.toFixed(1)} stars`
            : "What customers say about your products"
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-4">
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setStars(n);
                  setPage(1);
                }}
                className={`btn btn-sm ${stars === n ? "btn-dark" : "btn-outline"}`}
              >
                {n ? `${n} ★` : "All"}
              </button>
            ))}
          </div>
          <SearchInput
            value={query}
            onChange={(v) => {
              setQuery(v);
              setPage(1);
            }}
            placeholder="Search product, customer or text"
          />
        </div>

        <Table head={["Product", "Review", "Customer", "Date", { label: "", align: "right" }]} minWidth={860}>
          {loading ? (
            <EmptyRow colSpan={5}>Loading…</EmptyRow>
          ) : pageRows.length === 0 ? (
            <EmptyRow colSpan={5}>{reviews.length ? "No reviews match these filters." : "No reviews yet."}</EmptyRow>
          ) : (
            pageRows.map((r) => (
              <tr key={r.id} className="align-top hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <Link to={`/products/${r.productId}`} target="_blank" className="group flex items-center gap-3">
                    <span className="h-11 w-11 shrink-0 rounded bg-neutral-100">
                      {r.productImageUrl && (
                        <img src={r.productImageUrl} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply" />
                      )}
                    </span>
                    <span className="line-clamp-2 max-w-52 font-medium group-hover:underline">
                      {r.productName} <FiExternalLink className="inline h-3 w-3 text-neutral-400" />
                    </span>
                  </Link>
                </td>
                <td className="max-w-md px-4 py-3">
                  <StarRating value={r.rating} />
                  {r.title && <p className="mt-1 font-semibold">{r.title}</p>}
                  {r.comment ? (
                    <p className="mt-1 line-clamp-3 text-neutral-600">{r.comment}</p>
                  ) : (
                    !r.title && <p className="mt-1 text-neutral-400">Rating only</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">{r.customerName}</p>
                  <p className="text-xs text-neutral-500">{r.customerEmail}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-neutral-600">{formatDate(r.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(r)}
                    className="btn btn-sm btn-ghost text-red-600"
                    aria-label={`Delete review by ${r.customerName}`}
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </Table>
        <Pager page={page} total={filtered.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </Panel>
    </>
  );
};

export default AdminReviews;
