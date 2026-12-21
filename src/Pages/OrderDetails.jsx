import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowLeft, FiPackage } from "react-icons/fi";

import api from "../Services/api";
import { useCatalog } from "../hooks/useCatalog";
import { apiError, formatDate, formatPrice, shortId } from "../utils/format";
import { EmptyState, PageLoader, Spinner, StatusBadge } from "../Components/ui";

const MaybeLink = ({ to, className, children }) =>
  to ? <Link to={to} className={className}>{children}</Link> : <span className={className}>{children}</span>;

const STEPS = ["Placed", "Confirmed", "Shipped", "Delivered"];
const stepIndex = (status) =>
  ({ pending: 0, paid: 1, processing: 1, confirmed: 1, shipped: 2, delivered: 3 })[String(status).toLowerCase()] ?? 0;

const Progress = ({ status }) => {
  const current = stepIndex(status);
  return (
    <ol className="grid grid-cols-4">
      {STEPS.map((label, i) => (
        <li key={label} className="relative flex flex-col items-center text-center">
          {i > 0 && <span className={`absolute right-1/2 top-3 h-0.5 w-full ${i <= current ? "bg-ink" : "bg-neutral-200"}`} />}
          <span className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${i <= current ? "bg-ink text-brand" : "bg-neutral-200 text-neutral-500"}`}>
            {i + 1}
          </span>
          <span className={`mt-2 text-xs font-medium ${i <= current ? "text-ink" : "text-neutral-500"}`}>{label}</span>
        </li>
      ))}
    </ol>
  );
};

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const { products } = useCatalog();

  const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";
  const findProduct = (item) =>
    (item.productId && item.productId !== EMPTY_GUID && products.find((p) => p.id === item.productId)) ||
    products.find((p) => p.name === item.productName);

  const loadOrder = useCallback(async () => {
    try {
      const res = await api.get(`/order/${id}`);
      setOrder(res.data.data);
    } catch (err) {
      toast.error(apiError(err, "Failed to load order"));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancel = async () => {
    if (!window.confirm("Cancel this order? This can't be undone.")) return;
    setCancelling(true);
    try {
      await api.post(`/order/${id}/cancel`);
      toast.success("Order cancelled");
      await loadOrder();
    } catch (err) {
      toast.error(apiError(err, "Failed to cancel order"));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader label="Loading order…" />;

  if (!order) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={FiPackage}
          title="Order not found"
          text="We couldn't find this order in your account."
          action={<Link to="/profile#orders" className="btn btn-dark">Back to my orders</Link>}
        />
      </div>
    );
  }

  const cancelled = order.status === "Cancelled";
  const itemsTotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="container-x max-w-4xl py-8 sm:py-10">
      <Link to="/profile#orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-ink">
        <FiArrowLeft className="h-4 w-4" /> My orders
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="heading-display text-4xl">Order #{shortId(order.id)}</h1>
          <p className="mt-1 text-sm text-neutral-500">Placed on {formatDate(order.createdAt, true)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {!cancelled && (
        <div className="card mt-6 p-5 sm:p-6">
          <Progress status={order.status} />
        </div>
      )}

      <div className="card mt-6">
        <h2 className="border-b border-neutral-200 px-5 py-4 text-base font-semibold sm:px-6">
          Items ({order.items.length})
        </h2>
        <ul className="divide-y divide-neutral-200">
          {order.items.map((item, i) => {
            // Older orders may lack a product image; fall back to the catalogue.
            const product = findProduct(item);
            const image = item.imageUrl || product?.imageUrl;
            const href = product ? `/products/${product.id}` : null;
            return (
              <li key={`${item.productName}-${i}`} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                <MaybeLink to={href} className="h-16 w-16 shrink-0 rounded-md bg-surface">
                  {image && <img src={image} alt="" className="h-full w-full object-contain p-1.5 mix-blend-multiply" />}
                </MaybeLink>
                <div className="min-w-0 flex-1">
                  <MaybeLink to={href} className={`line-clamp-2 text-sm font-medium ${href ? "hover:underline" : ""}`}>{item.productName}</MaybeLink>
                  <p className="mt-0.5 text-sm text-neutral-500">
                    Qty {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
              </li>
            );
          })}
        </ul>
        <dl className="space-y-2 border-t border-neutral-200 px-5 py-4 text-sm sm:px-6">
          <div className="flex justify-between">
            <dt className="text-neutral-600">Items</dt>
            <dd>{formatPrice(order.subtotal || itemsTotal)}</dd>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between">
              <dt className="text-neutral-600">Coupon{order.couponCode ? ` (${order.couponCode})` : ""}</dt>
              <dd className="text-emerald-700">−{formatPrice(order.discountAmount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-neutral-600">Delivery</dt>
            <dd className="text-emerald-700">Free</dd>
          </div>
          <div className="flex justify-between pt-1 text-base font-semibold">
            <dt>Order total</dt>
            <dd>{formatPrice(order.totalPrice)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-neutral-600">
          Questions about this order? <Link to="/contact" className="link">Contact us</Link>
        </p>
        {order.status === "Pending" && (
          <button type="button" onClick={handleCancel} disabled={cancelling} className="btn btn-danger">
            {cancelling && <Spinner className="h-4 w-4" />} Cancel order
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderDetails;
