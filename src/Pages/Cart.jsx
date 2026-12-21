import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiHeart, FiLock, FiShoppingBag, FiTrash2, FiTag } from "react-icons/fi";

import { useCart } from "../Contexts/CartContext";
import { useWishlist } from "../Contexts/WishlistContext";
import { apiError, formatPrice } from "../utils/format";
import TrustStrip from "../Components/TrustStrip";
import { EmptyState, PageLoader, QuantityStepper } from "../Components/ui";

const MAX_QTY = 10;

export const OrderSummary = ({ subtotal, itemCount, children }) => (
  <div className="card p-5 sm:p-6">
    <h2 className="text-lg font-semibold">Order summary</h2>
    <dl className="mt-4 space-y-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-neutral-600">
          Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
        </dt>
        <dd className="font-medium">{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-neutral-600">Delivery</dt>
        <dd className="font-medium text-emerald-700">Free</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-neutral-200 pt-4">
        <dt className="text-base font-semibold">Total</dt>
        <dd className="text-xl font-bold">{formatPrice(subtotal)}</dd>
      </div>
      <p className="text-xs text-neutral-500">Inclusive of all taxes</p>
    </dl>
    {children}
  </div>
);

const CartLine = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [busy, setBusy] = useState(false);

  const run = async (action, success) => {
    setBusy(true);
    try {
      await action();
      if (success) toast.success(success);
    } catch (err) {
      toast.error(apiError(err, "Couldn't update your cart"));
    } finally {
      setBusy(false);
    }
  };

  const saveForLater = () =>
    run(async () => {
      if (!isWishlisted(item.productId)) await toggleWishlist({ id: item.productId });
      await removeFromCart(item.id);
    }, "Moved to your wishlist");

  return (
    <li className={`flex gap-4 py-5 transition-opacity sm:gap-5 ${busy ? "opacity-60" : ""}`}>
      <Link to={`/products/${item.productId}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-md bg-surface sm:h-28 sm:w-28">
        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-contain p-2 mix-blend-multiply" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <Link to={`/products/${item.productId}`} className="line-clamp-2 text-[15px] font-medium text-ink hover:underline">
            {item.name}
          </Link>
          <p className="shrink-0 text-[15px] font-semibold">{formatPrice(item.price * item.quantity)}</p>
        </div>
        <p className="mt-0.5 text-sm text-neutral-500">{formatPrice(item.price)} each</p>

        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-3">
          <QuantityStepper
            size="sm"
            value={item.quantity}
            max={MAX_QTY}
            disabled={busy}
            onDecrease={() => run(() => updateQuantity(item.id, item.quantity - 1))}
            onIncrease={() => run(() => updateQuantity(item.id, item.quantity + 1))}
          />
          <button type="button" onClick={saveForLater} disabled={busy} className="flex items-center gap-1.5 text-sm text-neutral-600 hover:text-ink">
            <FiHeart className="h-4 w-4" /> Save for later
          </button>
          <button type="button" onClick={() => run(() => removeFromCart(item.id), "Removed from cart")} disabled={busy} className="flex items-center gap-1.5 text-sm text-neutral-600 hover:text-red-600">
            <FiTrash2 className="h-4 w-4" /> Remove
          </button>
        </div>
      </div>
    </li>
  );
};

const Cart = () => {
  const { cart, loading, itemCount, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  if (loading) return <PageLoader label="Loading your cart…" />;

  if (cart.length === 0) {
    return (
      <div className="container-x py-12">
        <h1 className="heading-display mb-6 text-4xl">Your cart</h1>
        <EmptyState
          icon={FiShoppingBag}
          title="Your cart is empty"
          text="Browse our bestsellers and add something you like."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/products" className="btn btn-dark">Start shopping</Link>
              <Link to="/wishlist" className="btn btn-outline">View wishlist</Link>
            </div>
          }
        />
      </div>
    );
  }

  const handleClear = async () => {
    if (!window.confirm("Remove all items from your cart?")) return;
    try {
      await clearCart();
      toast.success("Cart cleared");
    } catch (err) {
      toast.error(apiError(err, "Couldn't clear your cart"));
    }
  };

  return (
    <div className="container-x py-8 sm:py-10">
      <div className="flex items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <h1 className="heading-display text-4xl">
          Your cart <span className="text-neutral-400">({itemCount})</span>
        </h1>
        <button type="button" onClick={handleClear} className="text-sm font-medium text-neutral-600 underline underline-offset-4 hover:text-red-600">
          Clear cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
        <ul className="divide-y divide-neutral-200">
          {cart.map((item) => (
            <CartLine key={item.id} item={item} />
          ))}
        </ul>

        <aside className="lg:pt-5">
          <div className="sticky top-36 space-y-4">
            <OrderSummary subtotal={subtotal} itemCount={itemCount}>
              <button type="button" onClick={() => navigate("/checkout")} className="btn btn-primary btn-lg mt-5 w-full">
                <FiLock className="h-4 w-4" /> Proceed to checkout
              </button>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-neutral-500">
                <FiTag className="h-3.5 w-3.5" /> Have a coupon? Apply it at checkout
              </p>
              <Link to="/products" className="mt-3 block text-center text-sm font-medium text-neutral-600 underline underline-offset-4 hover:text-ink">
                Continue shopping
              </Link>
            </OrderSummary>
            <div className="card p-5">
              <TrustStrip compact />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
