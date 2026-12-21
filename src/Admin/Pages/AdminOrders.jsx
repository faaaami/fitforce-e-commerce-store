import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClipboard,
  FiClock,
  FiCreditCard,
  FiPackage,
  FiPrinter,
  FiTruck,
  FiXCircle,
} from "react-icons/fi";

import api from "../../Services/api";
import { REALTIME_EVENT } from "../../Services/realtime";
import { apiError, formatDate, formatPrice, shortId } from "../../utils/format";
import { Spinner, StatusBadge } from "../../Components/ui";
import { AdminHeader, EmptyRow, Modal, Pager, Panel, SearchInput, StatTile, Table } from "../AdminUI";

const PAGE_SIZE = 12;

const COURIERS = ["Delhivery", "Blue Dart", "DTDC", "Ekart", "India Post", "Xpressbees", "Shadowfax", "Ecom Express"];

// Work queues, in the order an order moves through them.
const QUEUES = [
  { key: "confirm", label: "To confirm", match: (o) => o.nextStatus === "Processing", oldestFirst: true },
  { key: "payment", label: "Awaiting payment", match: (o) => o.awaitingPayment, oldestFirst: true },
  { key: "ship", label: "To ship", match: (o) => o.status === "Processing", oldestFirst: true },
  { key: "transit", label: "In transit", match: (o) => o.status === "Shipped", oldestFirst: true },
  { key: "delivered", label: "Delivered", match: (o) => o.status === "Delivered" },
  { key: "cancelled", label: "Cancelled", match: (o) => o.status === "Cancelled" },
  { key: "all", label: "All orders", match: () => true },
];

const NEXT_ACTION = {
  Processing: { label: "Confirm order", icon: FiCheckCircle },
  Shipped: { label: "Ship order", icon: FiTruck },
  Delivered: { label: "Mark delivered", icon: FiPackage },
};

const ageOf = (iso) => {
  const hours = Math.floor((Date.now() - new Date(iso).getTime()) / 36e5);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

const PaymentChip = ({ order }) => {
  if (order.paymentMethod === "Online") {
    return order.isPaid ? (
      <span className="badge bg-emerald-50 text-emerald-800">Paid online</span>
    ) : (
      <span className="badge bg-amber-50 text-amber-800">Online · unpaid</span>
    );
  }
  return order.isPaid ? (
    <span className="badge bg-emerald-50 text-emerald-800">COD · collected</span>
  ) : (
    <span className="badge bg-neutral-100 text-neutral-700">Cash on delivery</span>
  );
};

const escapeHtml = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Opens a printable packing slip in a new window.
const printPackingSlip = (o) => {
  const a = o.address || {};
  const rows = o.items
    .map((i) => `<tr><td>${escapeHtml(i.name)}</td><td style="text-align:center">${i.quantity}</td><td style="text-align:right">${escapeHtml(formatPrice(i.price * i.quantity))}</td></tr>`)
    .join("");
  const cod = o.paymentMethod !== "Online" && !o.isPaid;
  const html = `<!DOCTYPE html><html><head><title>Packing slip #${shortId(o.id)}</title>
<style>
 body{font-family:Inter,Arial,sans-serif;color:#0a0a0a;margin:32px;font-size:14px}
 h1{font-size:22px;margin:0} .muted{color:#666} table{width:100%;border-collapse:collapse;margin-top:16px}
 th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left} th{font-size:12px;text-transform:uppercase;color:#666}
 .box{border:2px solid #0a0a0a;padding:14px;margin-top:20px} .cod{background:#facc15;padding:10px 14px;font-weight:700;margin-top:16px;font-size:16px}
 .row{display:flex;justify-content:space-between;gap:24px}
</style></head><body>
<div class="row"><div><h1>FITFORCE</h1><div class="muted">Packing slip</div></div>
<div style="text-align:right"><strong>Order #${shortId(o.id)}</strong><div class="muted">${escapeHtml(formatDate(o.createdAt, true))}</div></div></div>
<div class="box"><div class="muted" style="font-size:12px;text-transform:uppercase">Ship to</div>
<div style="font-size:16px;font-weight:700;margin-top:4px">${escapeHtml(a.fullName)}</div>
<div>${escapeHtml(a.addressLine)}</div><div>${escapeHtml(a.city)}, ${escapeHtml(a.state)} ${escapeHtml(a.postalCode)}</div>
<div>Phone: ${escapeHtml(a.phoneNumber)}</div></div>
<table><thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Amount</th></tr></thead><tbody>${rows}</tbody></table>
<p style="text-align:right">Subtotal ${escapeHtml(formatPrice(o.subtotal))}${o.discount ? ` · Coupon ${escapeHtml(o.couponCode || "")} −${escapeHtml(formatPrice(o.discount))}` : ""}<br/><strong style="font-size:16px">Total ${escapeHtml(formatPrice(o.total))}</strong></p>
${cod ? `<div class="cod">CASH ON DELIVERY · Collect ${escapeHtml(formatPrice(o.total))}</div>` : `<p><strong>Prepaid</strong>, nothing to collect.</p>`}
${o.trackingNumber ? `<p class="muted">${escapeHtml(o.courierName)} · ${escapeHtml(o.trackingNumber)}</p>` : ""}
<script>window.onload=()=>window.print()</script></body></html>`;
  const w = window.open("", "_blank", "width=800,height=900");
  if (!w) {
    toast.error("Allow pop-ups to print the packing slip");
    return;
  }
  w.document.write(html);
  w.document.close();
};

const ShipForm = ({ order, onDone, onCancel }) => {
  const [courier, setCourier] = useState(COURIERS[0]);
  const [other, setOther] = useState("");
  const [tracking, setTracking] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const courierName = courier === "Other" ? other.trim() : courier;
    if (!courierName) return setError("Enter the courier name");
    if (!tracking.trim()) return setError("Enter the tracking number");
    setSaving(true);
    setError("");
    try {
      const res = await api.put(`/admin/orders/${order.id}/status`, {
        status: "Shipped",
        courierName,
        trackingNumber: tracking.trim(),
        note: note.trim() || null,
      });
      toast.success(`Order #${shortId(order.id)} shipped`);
      onDone(res.data.data);
    } catch (err) {
      setError(apiError(err, "Couldn't mark the order as shipped"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <p className="text-sm text-neutral-600">
        The customer will see the courier and tracking number on their order page.
      </p>
      <div>
        <label htmlFor="ship-courier" className="field-label">Courier</label>
        <select id="ship-courier" value={courier} onChange={(e) => setCourier(e.target.value)} className="field">
          {COURIERS.map((c) => (
            <option key={c}>{c}</option>
          ))}
          <option>Other</option>
        </select>
      </div>
      {courier === "Other" && (
        <div>
          <label htmlFor="ship-other" className="field-label">Courier name</label>
          <input id="ship-other" value={other} onChange={(e) => setOther(e.target.value)} maxLength={100} className="field" />
        </div>
      )}
      <div>
        <label htmlFor="ship-tracking" className="field-label">Tracking number</label>
        <input id="ship-tracking" value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={100} className="field font-mono" autoFocus />
      </div>
      <div>
        <label htmlFor="ship-note" className="field-label">Note <span className="font-normal text-neutral-400">(optional, internal)</span></label>
        <input id="ship-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={150} className="field" />
      </div>
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Back</button>
        <button type="submit" disabled={saving} className="btn btn-dark">
          {saving ? <Spinner className="h-4 w-4 border-neutral-500 border-t-white" /> : <FiTruck className="h-4 w-4" />} Mark as shipped
        </button>
      </div>
    </form>
  );
};

const CancelForm = ({ order, onDone, onCancel }) => {
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const paidOnline = order.paymentMethod === "Online" && order.isPaid;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await api.put(`/admin/orders/${order.id}/cancel`, { reason: reason.trim() || null });
      toast.success(res.data.message || "Order cancelled");
      onDone(res.data.data);
    } catch (err) {
      setError(apiError(err, "Couldn't cancel the order"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-neutral-600">
        The items go back into stock and the customer sees the order as cancelled. This can't be undone.
      </p>
      {paidOnline && (
        <p className="flex gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          The customer paid {formatPrice(order.total)} online. Refunds aren't automatic: refund them in your Razorpay dashboard.
        </p>
      )}
      <div>
        <label htmlFor="cancel-reason" className="field-label">Reason <span className="font-normal text-neutral-400">(optional, kept in the order history)</span></label>
        <input id="cancel-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} placeholder="e.g. Out of stock, customer request" className="field" />
      </div>
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Keep order</button>
        <button type="submit" disabled={saving} className="btn btn-danger">
          {saving && <Spinner className="h-4 w-4" />} Cancel order
        </button>
      </div>
    </form>
  );
};

const OrderView = ({ order, busy, onAdvance, onShip, onCancelOrder }) => {
  const a = order.address;
  const action = NEXT_ACTION[order.nextStatus];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          <PaymentChip order={order} />
          {order.refundNeeded && <span className="badge bg-red-50 text-red-700">Refund needed</span>}
        </div>
        <span className="text-sm text-neutral-500">Placed {formatDate(order.createdAt, true)}</span>
      </div>

      {order.awaitingPayment && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Waiting for the customer to pay online. It can be confirmed once payment arrives, or cancelled.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-md border border-neutral-200 p-4 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Ship to</p>
          {a ? (
            <>
              <p className="mt-1 font-semibold">{a.fullName}</p>
              <p className="text-neutral-600">{a.addressLine}</p>
              <p className="text-neutral-600">{a.city}, {a.state} {a.postalCode}</p>
              <p className="text-neutral-600">Phone: {a.phoneNumber}</p>
            </>
          ) : (
            <p className="mt-1 text-neutral-500">Address unavailable</p>
          )}
        </div>
        <div className="rounded-md border border-neutral-200 p-4 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Customer</p>
          <p className="mt-1 font-semibold">{order.userSnapshot?.name}</p>
          <p className="text-neutral-600">{order.userSnapshot?.email}</p>
          {order.trackingNumber && (
            <>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">Shipment</p>
              <p className="mt-1">{order.courierName}</p>
              <p className="font-mono text-neutral-700">{order.trackingNumber}</p>
            </>
          )}
        </div>
      </div>

      <div>
        <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-200">
          {order.items.map((i, idx) => (
            <li key={idx} className="flex items-center gap-3 px-3 py-2.5 text-sm">
              <span className="h-11 w-11 shrink-0 rounded bg-neutral-100">
                {i.image && <img src={i.image} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply" />}
              </span>
              <span className="flex-1">{i.name}</span>
              <span className="text-neutral-500">× {i.quantity}</span>
              <span className="w-20 text-right font-medium">{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 text-sm">
          {order.discount > 0 && (
            <>
              <div className="flex justify-between"><dt className="text-neutral-600">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-600">Coupon {order.couponCode}</dt><dd className="text-emerald-700">−{formatPrice(order.discount)}</dd></div>
            </>
          )}
          <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </div>

      {order.history?.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">History</p>
          <ol className="mt-2 space-y-3 border-l-2 border-neutral-200 pl-4">
            {order.history.map((h, idx) => (
              <li key={idx} className="relative text-sm">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-ink" />
                <p className="font-medium">
                  {h.fromStatus && h.fromStatus !== h.toStatus ? `${h.fromStatus} → ${h.toStatus}` : h.toStatus}
                </p>
                {h.note && <p className="text-neutral-600">{h.note}</p>}
                <p className="text-xs text-neutral-500">{formatDate(h.createdAt, true)} · {h.changedBy}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-4">
        <button type="button" onClick={() => printPackingSlip(order)} className="btn btn-outline btn-sm">
          <FiPrinter className="h-4 w-4" /> Packing slip
        </button>
        <div className="flex flex-wrap gap-2">
          {order.canCancel && (
            <button type="button" onClick={onCancelOrder} className="btn btn-ghost btn-sm text-red-600">
              Cancel order
            </button>
          )}
          {action && (
            <button
              type="button"
              disabled={busy}
              onClick={() => (order.nextStatus === "Shipped" ? onShip() : onAdvance(order))}
              className="btn btn-dark btn-sm"
            >
              {busy ? <Spinner className="h-4 w-4 border-neutral-500 border-t-white" /> : <action.icon className="h-4 w-4" />}
              {action.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState("confirm");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [busyIds, setBusyIds] = useState([]);
  // { order, mode: "view" | "ship" | "cancel" }
  const [dialog, setDialog] = useState(null);

  // Bumped to reload the orders when something changes on the server.
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    api
      .get("/admin/orders")
      .then((res) => setOrders(res.data?.data || []))
      .catch((err) => toast.error(apiError(err, "Couldn't load orders")))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  useEffect(() => {
    const onRealtime = (e) => {
      const type = e.detail?.type || "";
      if (type.startsWith("order.") || type.startsWith("payment.")) setReloadKey((k) => k + 1);
    };
    window.addEventListener(REALTIME_EVENT, onRealtime);
    return () => window.removeEventListener(REALTIME_EVENT, onRealtime);
  }, []);

  const replace = useCallback((updated) => {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    setDialog((d) => (d && d.order.id === updated.id ? { order: updated, mode: "view" } : d));
  }, []);

  const closeDialog = useCallback(() => setDialog(null), []);

  const counts = useMemo(() => Object.fromEntries(QUEUES.map((q) => [q.key, orders.filter(q.match).length])), [orders]);
  const refunds = orders.filter((o) => o.refundNeeded).length;
  const current = QUEUES.find((q) => q.key === queue);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter(current.match)
      .filter(
        (o) =>
          !q ||
          String(o.id).toLowerCase().includes(q) ||
          o.userSnapshot?.name?.toLowerCase().includes(q) ||
          o.userSnapshot?.email?.toLowerCase().includes(q) ||
          o.address?.city?.toLowerCase().includes(q) ||
          o.trackingNumber?.toLowerCase().includes(q)
      )
      .sort((a, b) => (current.oldestFirst ? 1 : -1) * (new Date(a.createdAt) - new Date(b.createdAt)));
  }, [orders, current, search]);

  const pageRows = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Bulk actions only for steps that need no extra details.
  const bulkStatus = queue === "confirm" ? "Processing" : queue === "transit" ? "Delivered" : null;
  const selectedVisible = selected.filter((id) => visible.some((o) => o.id === id));
  const allOnPageSelected = pageRows.length > 0 && pageRows.every((o) => selected.includes(o.id));

  const advance = async (order, status = order.nextStatus, quiet = false) => {
    setBusyIds((b) => [...b, order.id]);
    try {
      const res = await api.put(`/admin/orders/${order.id}/status`, { status });
      replace(res.data.data);
      if (!quiet) toast.success(`Order #${shortId(order.id)}: ${NEXT_ACTION[status]?.label.replace("Mark ", "") || status}`);
      return true;
    } catch (err) {
      toast.error(`#${shortId(order.id)}: ${apiError(err, "Couldn't update the order")}`);
      return false;
    } finally {
      setBusyIds((b) => b.filter((id) => id !== order.id));
    }
  };

  const runBulk = async () => {
    const targets = orders.filter((o) => selectedVisible.includes(o.id));
    let ok = 0;
    for (const o of targets) if (await advance(o, bulkStatus, true)) ok += 1;
    setSelected([]);
    if (ok) toast.success(`${ok} order${ok > 1 ? "s" : ""} ${bulkStatus === "Processing" ? "confirmed" : "marked delivered"}`);
  };

  const rowAction = (o) => {
    const action = NEXT_ACTION[o.nextStatus];
    if (!action) return null;
    const busy = busyIds.includes(o.id);
    return (
      <button
        type="button"
        disabled={busy}
        onClick={(e) => {
          e.stopPropagation();
          if (o.nextStatus === "Shipped") setDialog({ order: o, mode: "ship" });
          else advance(o);
        }}
        className="btn btn-sm btn-dark whitespace-nowrap"
      >
        {busy ? <Spinner className="h-3.5 w-3.5 border-neutral-500 border-t-white" /> : <action.icon className="h-3.5 w-3.5" />}
        {action.label}
      </button>
    );
  };

  const dialogTitle = dialog
    ? { view: `Order #${shortId(dialog.order.id)}`, ship: `Ship order #${shortId(dialog.order.id)}`, cancel: `Cancel order #${shortId(dialog.order.id)}` }[dialog.mode]
    : "";

  return (
    <>
      <AdminHeader title="Orders & dispatch" subtitle="Work through each queue: confirm, pack and ship, then mark delivered" />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile label="To confirm" value={counts.confirm} icon={FiClipboard} accent />
        <StatTile label="Awaiting payment" value={counts.payment} icon={FiCreditCard} />
        <StatTile label="To ship" value={counts.ship} icon={FiPackage} />
        <StatTile label="In transit" value={counts.transit} icon={FiTruck} />
        <StatTile label="Refunds needed" value={refunds} icon={refunds ? FiAlertTriangle : FiXCircle} />
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-4">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Order queues">
            {QUEUES.map((q) => (
              <button
                key={q.key}
                type="button"
                role="tab"
                aria-selected={queue === q.key}
                onClick={() => {
                  setQueue(q.key);
                  setPage(1);
                  setSelected([]);
                }}
                className={`h-8 rounded-full px-3 text-xs font-semibold ${queue === q.key ? "bg-ink text-white" : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"}`}
              >
                {q.label} <span className="opacity-60">{counts[q.key]}</span>
              </button>
            ))}
          </div>
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Order, customer, city or tracking no."
          />
        </div>

        {bulkStatus && selectedVisible.length > 0 && (
          <div className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-brand-50 px-4 py-2.5 text-sm">
            <span>
              <strong>{selectedVisible.length}</strong> selected
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={() => setSelected([])} className="btn btn-ghost btn-sm">Clear</button>
              <button type="button" onClick={runBulk} disabled={busyIds.length > 0} className="btn btn-dark btn-sm">
                {bulkStatus === "Processing" ? <FiCheckCircle className="h-4 w-4" /> : <FiPackage className="h-4 w-4" />}
                {bulkStatus === "Processing" ? "Confirm selected" : "Mark selected delivered"}
              </button>
            </div>
          </div>
        )}

        <Table
          head={[
            bulkStatus
              ? {
                  label: (
                    <input
                      type="checkbox"
                      aria-label="Select all on this page"
                      checked={allOnPageSelected}
                      onChange={(e) =>
                        setSelected((s) =>
                          e.target.checked ? [...new Set([...s, ...pageRows.map((o) => o.id)])] : s.filter((id) => !pageRows.some((o) => o.id === id))
                        )
                      }
                      className="h-4 w-4 accent-ink"
                    />
                  ),
                }
              : "",
            "Order",
            "Customer",
            "Items",
            { label: "Total", align: "right" },
            "Status",
            { label: "Next step", align: "right" },
          ]}
          minWidth={980}
        >
          {loading ? (
            <EmptyRow colSpan={7}>Loading…</EmptyRow>
          ) : pageRows.length === 0 ? (
            <EmptyRow colSpan={7}>
              {search ? "No orders match your search." : queue === "all" ? "No orders yet." : `Nothing in "${current.label}" right now.`}
            </EmptyRow>
          ) : (
            pageRows.map((o) => (
              <tr key={o.id} onClick={() => setDialog({ order: o, mode: "view" })} className="cursor-pointer align-top hover:bg-neutral-50">
                <td className="w-10 px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  {bulkStatus && (
                    <input
                      type="checkbox"
                      aria-label={`Select order ${shortId(o.id)}`}
                      checked={selected.includes(o.id)}
                      onChange={(e) => setSelected((s) => (e.target.checked ? [...s, o.id] : s.filter((id) => id !== o.id)))}
                      className="h-4 w-4 accent-ink"
                    />
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-mono text-xs font-semibold">#{shortId(o.id)}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-neutral-500">
                    <FiClock className="h-3 w-3" /> {ageOf(o.createdAt)}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">{o.userSnapshot?.name}</p>
                  <p className="text-xs text-neutral-500">{o.address ? `${o.address.city}, ${o.address.state}` : o.userSnapshot?.email}</p>
                </td>
                <td className="max-w-56 px-4 py-3">
                  <p className="line-clamp-1">{o.items[0]?.name}</p>
                  <p className="text-xs text-neutral-500">
                    {o.items.reduce((s, i) => s + i.quantity, 0)} item{o.items.reduce((s, i) => s + i.quantity, 0) > 1 ? "s" : ""}
                    {o.items.length > 1 && ` · ${o.items.length} products`}
                  </p>
                </td>
                <td className="px-4 py-3 text-right">
                  <p className="font-semibold">{formatPrice(o.total)}</p>
                  <div className="mt-1"><PaymentChip order={o} /></div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={o.status} />
                  {o.refundNeeded && <p className="mt-1 text-xs font-semibold text-red-600">Refund needed</p>}
                  {o.trackingNumber && o.status === "Shipped" && <p className="mt-1 text-xs text-neutral-500">{o.courierName}</p>}
                </td>
                <td className="px-4 py-3 text-right">
                  {rowAction(o) || (o.awaitingPayment ? <span className="text-xs text-amber-700">Waiting for payment</span> : <span className="text-xs text-neutral-400">—</span>)}
                </td>
              </tr>
            ))
          )}
        </Table>
        <Pager page={page} total={visible.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </Panel>

      {dialog && (
        <Modal title={dialogTitle} onClose={closeDialog} width={dialog.mode === "view" ? "max-w-2xl" : "max-w-md"}>
          {dialog.mode === "view" && (
            <OrderView
              order={dialog.order}
              busy={busyIds.includes(dialog.order.id)}
              onAdvance={(o) => advance(o)}
              onShip={() => setDialog({ order: dialog.order, mode: "ship" })}
              onCancelOrder={() => setDialog({ order: dialog.order, mode: "cancel" })}
            />
          )}
          {dialog.mode === "ship" && (
            <ShipForm order={dialog.order} onDone={replace} onCancel={() => setDialog({ order: dialog.order, mode: "view" })} />
          )}
          {dialog.mode === "cancel" && (
            <CancelForm order={dialog.order} onDone={replace} onCancel={() => setDialog({ order: dialog.order, mode: "view" })} />
          )}
        </Modal>
      )}
    </>
  );
};

export default AdminOrders;
