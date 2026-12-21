import React from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { FiCheck } from "react-icons/fi";
import { formatPrice, shortId } from "../utils/format";

const OrderSuccess = () => {
  const { state } = useLocation();
  if (!state?.orderId) return <Navigate to="/profile#orders" replace />;

  const { orderId, method, total, address } = state;
  const paidOnline = method && method !== "COD";

  return (
    <div className="container-x flex justify-center py-12 sm:py-16">
      <div className="card w-full max-w-xl p-6 text-center sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand text-ink">
          <FiCheck className="h-7 w-7" strokeWidth={3} />
        </span>
        <h1 className="heading-display mt-5 text-4xl">Order placed</h1>
        <p className="mt-2 text-neutral-600">
          Thank you for shopping with FitForce. {paidOnline ? "Your payment was successful." : "Please keep the amount ready at delivery."}
        </p>

        <dl className="mt-8 grid gap-4 rounded-lg bg-surface p-5 text-left text-sm sm:grid-cols-2">
          <div>
            <dt className="text-neutral-500">Order number</dt>
            <dd className="mt-0.5 font-semibold">#{shortId(orderId)}</dd>
          </div>
          {total !== undefined && (
            <div>
              <dt className="text-neutral-500">{paidOnline ? "Amount paid" : "Amount payable"}</dt>
              <dd className="mt-0.5 font-semibold">{formatPrice(total)}</dd>
            </div>
          )}
          <div>
            <dt className="text-neutral-500">Payment</dt>
            <dd className="mt-0.5 font-semibold">{paidOnline ? "Paid online" : "Cash on delivery"}</dd>
          </div>
          {address && (
            <div>
              <dt className="text-neutral-500">Delivering to</dt>
              <dd className="mt-0.5 font-semibold">
                {address.fullName}, {address.city}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link to={`/orderdetails/${orderId}`} className="btn btn-dark btn-lg">
            View order
          </Link>
          <Link to="/products" className="btn btn-outline btn-lg">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
