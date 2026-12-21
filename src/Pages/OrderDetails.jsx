import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiAlertCircle, FiArrowLeft, FiCheck, FiCreditCard, FiPackage, FiTruck } from "react-icons/fi";

import api from "../Services/api";
import { REALTIME_EVENT } from "../Services/realtime";
import { payOnline } from "../Services/payments";
import { useCatalog } from "../hooks/useCatalog";
import { apiError, formatDate, formatPrice, shortId } from "../utils/format";
import { EmptyState, PageLoader, Spinner, StatusBadge } from "../Components/ui";

const MaybeLink = ({ to, className, children }) =>
  to ? <Link to={to} className={className}>{children}</Link> : <span className={className}>{children}</span>;

// Customer-facing tracking steps and the date each was reached.
const trackingSteps = (o) => [
  { label: "Placed", at: o.createdAt },
  { label: "Confirmed", at: o.confirmedAt },
  { label: "Shipped", at: o.shippedAt },
  { label: "Delivered", at: o.deliveredAt },
];

const Progress = ({ order }) => {
  const steps = trackingSteps(order);
  const current = steps.reduce((last, s, i) => (s.at ? i : last), 0);
  return (
    <ol className="grid grid-cols-4">
      {steps.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step.label} className="relative flex flex-col items-center text-center">
            {i > 0 && <span className={`absolute right-1/2 top-3 h-0.5 w-full ${done ? "bg-ink" : "bg-neutral-200"}`} />}
            <span className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${done ? "bg-ink text-brand" : "bg-neutral-200 text-neutral-500"}`}>
              {done ? <FiCheck className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`mt-2 text-xs font-medium ${done ? "text-ink" : "text-neutral-500"}`}>{step.label}</span>
            {step.at && <span className="mt-0.5 text-[11px] text-neutral-500">{formatDate(step.at)}</span>}
          </li>
        );
      })}
    </ol>
  );
};

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);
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

  // Refresh this order when the store updates it (confirmed, shipped, paid, cancelled...).
  useEffect(() => {
    const onRealtime = (e) => {
      if (e.detail?.data?.orderId === id) loadOrder();
    };
    window.addEventListener(REALTIME_EVENT, onRealtime);
    return () => window.removeEventListener(REALTIME_EVENT, onRealtime);
  }, [id, loadOrder]);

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

  const handlePay = async () => {
    setPaying(true);
    try {
      const result = await payOnline(id);
      if (result === "paid") toast.success("Payment received. Thank you!");
      else toast.info("Payment not completed");
    } catch (err) {
      toast.error(
        err.stage === "verify"
          ? apiError(err, "We couldn't verify your payment. Contact us if money was deducted.")
          : apiError(err, err.message || "Online payment couldn't start")
      );
    } finally {
      setPaying(false);
      loadOrder();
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
        <StatusBadge status={order.status} customer />
      </div>

      {order.awaitingPayment && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="flex items-start gap-2.5 text-sm text-amber-900">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Waiting for payment.</strong> We'll start preparing your order once you pay {formatPrice(order.totalPrice)} online.
            </span>
          </p>
          <button type="button" onClick={handlePay} disabled={paying} className="btn btn-primary">
            {paying ? <Spinner className="h-4 w-4" /> : <FiCreditCard className="h-4 w-4" />} Pay now
          </button>
        </div>
      )}

      {cancelled ? (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          This order was cancelled{order.cancelledAt ? ` on ${formatDate(order.cancelledAt, true)}` : ""}.
          {order.refundNeeded && " You paid online, so your refund will be processed to the original payment method."}
        </div>
      ) : (
        <div className="card mt-6 p-5 sm:p-6">
          <Progress order={order} />
          {order.trackingNumber && (
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md bg-surface px-4 py-3 text-sm">
              <span className="flex items-center gap-2 font-semibold text-ink">
                <FiTruck className="h-4 w-4" /> Shipped with {order.courierName}
              </span>
              <span className="text-neutral-600">
                Tracking number: <span className="font-mono font-semibold text-ink">{order.trackingNumber}</span>
              </span>
            </div>
          )}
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
          <div className="flex justify-between border-t border-neutral-200 pt-3">
            <dt className="text-neutral-600">Payment</dt>
            <dd className="text-right">
              {order.paymentMethod === "Online" ? "Online payment" : "Cash on delivery"}
              <span className={`ml-2 text-xs font-semibold ${order.isPaid ? "text-emerald-700" : "text-amber-700"}`}>
                {order.isPaid ? "Paid" : order.paymentMethod === "Online" ? "Not paid yet" : "Pay at delivery"}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-neutral-600">
          Questions about this order? <Link to="/contact" className="link">Contact us</Link>
        </p>
        {order.canCancel && (
          <button type="button" onClick={handleCancel} disabled={cancelling} className="btn btn-danger">
            {cancelling && <Spinner className="h-4 w-4" />} Cancel order
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderDetails;
