import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiCheck, FiCreditCard, FiLock, FiMapPin, FiPlus, FiShoppingBag, FiTruck } from "react-icons/fi";

import api from "../Services/api";
import { useCart } from "../Contexts/CartContext";
import { apiError, formatPrice } from "../utils/format";
import AddressForm from "../Components/AddressForm";
import CouponBox from "../Components/CouponBox";
import { EmptyState, PageLoader, Spinner } from "../Components/ui";

const Step = ({ number, title, done, children, action }) => (
  <section className="card">
    <header className="flex items-center justify-between gap-4 border-b border-neutral-200 px-5 py-4 sm:px-6">
      <h2 className="flex items-center gap-3 text-base font-semibold">
        <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-600 text-white" : "bg-ink text-white"}`}>
          {done ? <FiCheck className="h-4 w-4" /> : number}
        </span>
        {title}
      </h2>
      {action}
    </header>
    <div className="p-5 sm:p-6">{children}</div>
  </section>
);

const Radio = ({ checked, onChange, children, name }) => (
  <label
    className={`flex cursor-pointer gap-3 rounded-md border p-4 transition-colors ${
      checked ? "border-ink bg-brand-50 ring-1 ring-ink" : "border-neutral-300 hover:border-neutral-500"
    }`}
  >
    <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-1 h-4 w-4 shrink-0 accent-ink" />
    <div className="min-w-0 flex-1">{children}</div>
  </label>
);

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, loading: cartLoading, loadCart } = useCart();

  // Buy now passes { productId, quantity }; otherwise the whole cart is ordered.
  const buyNowId = location.state?.productId;
  const buyNowQty = location.state?.quantity || 1;

  const [buyNowProduct, setBuyNowProduct] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [addressesLoaded, setAddressesLoaded] = useState(false);
  const [addressId, setAddressId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [method, setMethod] = useState("COD");
  const [placing, setPlacing] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const placingRef = useRef(false);

  const loadAddresses = useCallback(async (previousIds = null) => {
    try {
      const res = await api.get("/address");
      const list = res.data.data || [];
      setAddresses(list);
      setAddressId((current) => {
        const added = previousIds && list.find((a) => !previousIds.includes(a.id));
        if (added) return added.id;
        if (current && list.some((a) => a.id === current)) return current;
        return (list.find((a) => a.isDefault) || list[0])?.id || null;
      });
      setShowForm(list.length === 0);
    } catch (err) {
      toast.error(apiError(err, "Couldn't load your addresses"));
    } finally {
      setAddressesLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  useEffect(() => {
    if (!buyNowId) return;
    api
      .get(`/product/${buyNowId}`)
      .then((res) => setBuyNowProduct(res.data.data))
      .catch(() => toast.error("Couldn't load the product"));
  }, [buyNowId]);

  const lines = buyNowId
    ? buyNowProduct
      ? [{ key: buyNowProduct.id, name: buyNowProduct.name, imageUrl: buyNowProduct.imageUrl, price: buyNowProduct.price, quantity: buyNowQty }]
      : []
    : cart.map((i) => ({ key: i.id, name: i.name, imageUrl: i.imageUrl, price: i.price, quantity: i.quantity }));

  const itemCount = lines.reduce((s, l) => s + l.quantity, 0);
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = subtotal - discount;
  const selectedAddress = addresses.find((a) => a.id === addressId);

  if (!addressesLoaded || (buyNowId ? !buyNowProduct : cartLoading)) {
    return <PageLoader label="Preparing checkout…" />;
  }

  if (lines.length === 0) {
    return (
      <div className="container-x py-12">
        <EmptyState
          icon={FiShoppingBag}
          title="Nothing to check out"
          text="Your cart is empty. Add a few products first."
          action={<Link to="/products" className="btn btn-dark">Shop products</Link>}
        />
      </div>
    );
  }

  const finish = async (orderId) => {
    // The backend empties the cart when an order is placed; refresh our copy.
    await loadCart();
    navigate("/ordersuccess", { replace: true, state: { orderId, method, total, address: selectedAddress } });
  };

  const placeOrder = async () => {
    if (placingRef.current) return;
    if (!addressId) {
      toast.error("Choose a delivery address");
      return;
    }

    placingRef.current = true;
    setPlacing(true);
    const release = () => {
      placingRef.current = false;
      setPlacing(false);
    };

    let orderId = null;
    try {
      const payload = { addressId, quantity: buyNowQty };
      if (buyNowId) payload.productId = buyNowId;
      if (coupon) payload.couponCode = coupon.code;

      const orderRes = await api.post("/order/checkout", payload);
      orderId = orderRes.data.data.orderId;

      if (method === "COD") {
        await finish(orderId);
        return;
      }

      // Online payment through Razorpay
      const paymentRes = await api.post(`/payment/create-order/${orderId}`);
      const paymentData = paymentRes.data.data;

      if (!window.Razorpay) {
        toast.error("Payment service didn't load. Your order is saved; please try again from the order page.");
        await loadCart();
        navigate(`/orderdetails/${orderId}`);
        return;
      }

      const razorpay = new window.Razorpay({
        key: paymentData.key,
        amount: paymentData.amount,
        currency: "INR",
        name: "FitForce",
        description: "Order payment",
        order_id: paymentData.razorpayOrderId,
        prefill: { name: selectedAddress?.fullName, contact: selectedAddress?.phoneNumber },
        theme: { color: "#0a0a0a" },
        handler: async (response) => {
          try {
            await api.post("/payment/verify", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            await finish(orderId);
          } catch (err) {
            toast.error(apiError(err, "We couldn't verify your payment. Contact us if money was deducted."));
            navigate(`/orderdetails/${orderId}`);
          } finally {
            release();
          }
        },
        modal: {
          ondismiss: async () => {
            release();
            toast.info("Payment not completed. Your order is saved as pending.");
            await loadCart();
            navigate(`/orderdetails/${orderId}`);
          },
        },
      });
      razorpay.on("payment.failed", (res) => toast.error(res?.error?.description || "Payment failed"));
      razorpay.open();
      return; // released by the Razorpay callbacks
    } catch (err) {
      if (orderId) {
        // The order exists (and the backend emptied the cart) but payment couldn't start.
        toast.error(apiError(err, "Your order is saved as pending, but online payment couldn't start. You can cancel it here or contact us."));
        await loadCart();
        release();
        navigate(`/orderdetails/${orderId}`);
        return;
      }
      const message = apiError(err, "Something went wrong while placing your order");
      // The coupon is checked again when the order is placed; drop it if it no longer applies.
      if (coupon && /coupon/i.test(message)) setCoupon(null);
      toast.error(message);
    }
    release();
  };

  return (
    <div className="container-x py-8 sm:py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="heading-display text-4xl">Checkout</h1>
        <Link to={buyNowId ? `/products/${buyNowId}` : "/cart"} className="text-sm font-medium text-neutral-600 underline underline-offset-4 hover:text-ink">
          {buyNowId ? "Back to product" : "Back to cart"}
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-8">
        <div className="space-y-6">
          {/* 1. Address */}
          <Step
            number={1}
            title="Delivery address"
            done={!!selectedAddress && !showForm}
            action={
              addresses.length > 0 &&
              !showForm && (
                <button type="button" onClick={() => setShowForm(true)} className="flex items-center gap-1.5 text-sm font-semibold text-ink hover:underline">
                  <FiPlus className="h-4 w-4" /> Add new
                </button>
              )
            }
          >
            {showForm ? (
              <>
                {addresses.length === 0 && (
                  <p className="mb-5 flex items-center gap-2 text-sm text-neutral-600">
                    <FiMapPin className="h-4 w-4" /> Where should we deliver your order?
                  </p>
                )}
                <AddressForm
                  submitLabel="Save and deliver here"
                  onSaved={() => loadAddresses(addresses.map((a) => a.id))}
                  onCancel={addresses.length ? () => setShowForm(false) : undefined}
                />
              </>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <Radio key={a.id} name="address" checked={addressId === a.id} onChange={() => setAddressId(a.id)}>
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      {a.fullName}
                      {a.isDefault && <span className="badge bg-neutral-200 text-neutral-700">Default</span>}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                      {a.addressLine}, {a.city}, {a.state} {a.postalCode}
                    </p>
                    <p className="mt-1 text-sm text-neutral-600">Phone: {a.phoneNumber}</p>
                  </Radio>
                ))}
              </div>
            )}
          </Step>

          {/* 2. Payment */}
          <Step number={2} title="Payment method">
            <div className="space-y-3">
              <Radio name="payment" checked={method === "UPI"} onChange={() => setMethod("UPI")}>
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <FiCreditCard className="h-4 w-4" /> Pay online
                </p>
                <p className="mt-0.5 text-sm text-neutral-600">UPI, debit & credit cards, net banking and wallets, secured by Razorpay</p>
              </Radio>
              <Radio name="payment" checked={method === "COD"} onChange={() => setMethod("COD")}>
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <FiTruck className="h-4 w-4" /> Cash on delivery
                </p>
                <p className="mt-0.5 text-sm text-neutral-600">Pay in cash or UPI when your order arrives</p>
              </Radio>
            </div>
          </Step>
        </div>

        {/* Summary */}
        <aside>
          <div className="card sticky top-6 p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <ul className="mt-4 max-h-80 space-y-4 overflow-y-auto pr-1">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3">
                  <span className="relative h-16 w-16 shrink-0 rounded-md bg-surface">
                    <img src={l.imageUrl} alt="" className="h-full w-full object-contain p-1.5 mix-blend-multiply" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-white">
                      {l.quantity}
                    </span>
                  </span>
                  <p className="line-clamp-2 flex-1 text-sm">{l.name}</p>
                  <p className="text-sm font-semibold">{formatPrice(l.price * l.quantity)}</p>
                </li>
              ))}
            </ul>

            <div className="mt-5 border-t border-neutral-200 pt-5">
              <CouponBox
                productId={buyNowId}
                quantity={buyNowQty}
                subtotal={subtotal}
                applied={coupon}
                onApply={(quote) => {
                  setCoupon(quote);
                  toast.success(`${quote.code} applied. You save ${formatPrice(quote.discount)}`);
                }}
                onRemove={() => setCoupon(null)}
              />
            </div>

            <dl className="mt-5 space-y-3 border-t border-neutral-200 pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-600">Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</dt>
                <dd className="font-medium">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Coupon ({coupon.code})</dt>
                  <dd className="font-medium text-emerald-700">−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-neutral-600">Delivery</dt>
                <dd className="font-medium text-emerald-700">Free</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-neutral-200 pt-4">
                <dt className="text-base font-semibold">Total</dt>
                <dd className="text-xl font-bold">{formatPrice(total)}</dd>
              </div>
              {discount > 0 && (
                <p className="text-right text-xs font-semibold text-emerald-700">You save {formatPrice(discount)} on this order</p>
              )}
            </dl>

            <button
              type="button"
              onClick={placeOrder}
              disabled={placing || !addressId || showForm}
              className="btn btn-primary btn-lg mt-5 w-full"
            >
              {placing ? <Spinner className="h-4 w-4" /> : <FiLock className="h-4 w-4" />}
              {method === "COD" ? "Place order" : `Pay ${formatPrice(total)}`}
            </button>
            {(!addressId || showForm) && (
              <p className="mt-2 text-center text-xs text-neutral-500">Add or choose a delivery address to continue</p>
            )}
            <p className="mt-4 text-center text-xs leading-relaxed text-neutral-500">
              By placing your order you agree to FitForce's terms. Pending orders can be cancelled from your account.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
