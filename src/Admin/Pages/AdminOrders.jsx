import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { FiCheckCircle, FiClock, FiList, FiTruck, FiXCircle } from "react-icons/fi";

import api from "../../Services/api";
import { apiError, formatDate, formatPrice, shortId } from "../../utils/format";
import { StatusBadge } from "../../Components/ui";
import { AdminHeader, EmptyRow, Modal, Pager, Panel, SearchInput, StatTile, Table } from "../AdminUI";

// Statuses the backend accepts for PUT /admin/orders/{id}/status.
const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
const FILTERS = ["All", "Pending", "Paid", "Processing", "Shipped", "Delivered", "Cancelled"];
const PAGE_SIZE = 10;

const StatusSelect = ({ order, onChange }) => (
  <select
    value={order.status}
    onClick={(e) => e.stopPropagation()}
    onChange={(e) => onChange(order.id, e.target.value)}
    className="h-8 rounded-md border border-neutral-300 bg-white px-2 text-xs font-medium outline-none focus:border-ink"
    aria-label={`Status of order ${shortId(order.id)}`}
  >
    {!STATUSES.includes(order.status) && <option value={order.status}>{order.status}</option>}
    {STATUSES.map((s) => (
      <option key={s} value={s}>{s}</option>
    ))}
  </select>
);

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [active, setActive] = useState(null);

  useEffect(() => {
    api
      .get("/admin/orders")
      .then((res) => {
        const data = res.data?.data || [];
        setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => toast.error(apiError(err, "Couldn't load orders")))
      .finally(() => setLoading(false));
  }, []);

  const count = (s) => orders.filter((o) => o.status === s).length;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...orders]
      .filter((o) => filter === "All" || o.status === filter)
      .filter(
        (o) =>
          !q ||
          String(o.id).toLowerCase().includes(q) ||
          o.userSnapshot?.name?.toLowerCase().includes(q) ||
          o.userSnapshot?.email?.toLowerCase().includes(q)
      )
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [orders, filter, search]);

  const pageRows = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, null, { params: { status } });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      setActive((a) => (a?.id === orderId ? { ...a, status } : a));
      toast.success(`Order marked ${status}`);
    } catch (err) {
      toast.error(apiError(err, "Failed to update status"));
    }
  };


  return (
    <>
      <AdminHeader title="Orders" subtitle="Update fulfilment status and review order contents" />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile label="All orders" value={orders.length} icon={FiList} accent />
        <StatTile label="To fulfil" value={count("Pending") + count("Paid") + count("Processing")} icon={FiClock} />
        <StatTile label="Shipped" value={count("Shipped")} icon={FiTruck} />
        <StatTile label="Delivered" value={count("Delivered")} icon={FiCheckCircle} />
        <StatTile label="Cancelled" value={count("Cancelled")} icon={FiXCircle} />
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-4">
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFilter(f);
                  setPage(1);
                }}
                className={`h-8 rounded-full px-3 text-xs font-semibold ${filter === f ? "bg-ink text-white" : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"}`}
              >
                {f} {f !== "All" && <span className="opacity-60">{count(f)}</span>}
              </button>
            ))}
          </div>
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search order, customer or email"
          />
        </div>

        <Table head={["Order", "Customer", "Date", "Items", { label: "Total", align: "right" }, "Status"]}>
          {loading ? (
            <EmptyRow colSpan={6}>Loading orders…</EmptyRow>
          ) : pageRows.length === 0 ? (
            <EmptyRow colSpan={6}>No orders match.</EmptyRow>
          ) : (
            pageRows.map((o) => (
              <tr key={o.id} onClick={() => setActive(o)} className="cursor-pointer hover:bg-neutral-50">
                <td className="px-4 py-3 font-semibold">#{shortId(o.id)}</td>
                <td className="px-4 py-3">
                  <p className="font-medium">{o.userSnapshot?.name || "Customer"}</p>
                  <p className="text-xs text-neutral-500">{o.userSnapshot?.email}</p>
                </td>
                <td className="px-4 py-3 text-neutral-600">{formatDate(o.createdAt)}</td>
                <td className="px-4 py-3 text-neutral-600">{o.items?.reduce((s, i) => s + i.quantity, 0) || 0}</td>
                <td className="px-4 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                <td className="px-4 py-3"><StatusSelect order={o} onChange={updateStatus} /></td>
              </tr>
            ))
          )}
        </Table>
        <Pager page={page} total={visible.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </Panel>

      {active && (
        <Modal title={`Order #${shortId(active.id)}`} onClose={() => setActive(null)}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{active.userSnapshot?.name}</p>
              <p className="text-sm text-neutral-500">{active.userSnapshot?.email}</p>
              <p className="mt-1 text-xs text-neutral-500">Placed {formatDate(active.createdAt, true)}</p>
            </div>
            <StatusBadge status={active.status} />
          </div>
          <ul className="mt-5 divide-y divide-neutral-100 rounded-md border border-neutral-200">
            {(active.items || []).map((i, idx) => (
              <li key={idx} className="flex items-center gap-3 p-3 text-sm">
                <span className="h-12 w-12 shrink-0 rounded bg-neutral-100">
                  {i.image && <img src={i.image} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply" />}
                </span>
                <span className="flex-1">{i.name}</span>
                <span className="text-neutral-500">× {i.quantity}</span>
                <span className="w-20 text-right font-medium">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          {active.discount > 0 && (
            <dl className="mt-4 space-y-1 border-t border-neutral-200 pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-600">Subtotal</dt>
                <dd>{formatPrice(active.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-600">Coupon {active.couponCode}</dt>
                <dd className="text-emerald-700">−{formatPrice(active.discount)}</dd>
              </div>
            </dl>
          )}
          <div className="mt-4 flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm">
              Status <StatusSelect order={active} onChange={updateStatus} />
            </label>
            <p className="text-lg font-bold">{formatPrice(active.total)}</p>
          </div>
        </Modal>
      )}
    </>
  );
};

export default AdminOrders;
