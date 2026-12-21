import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { FiBell } from "react-icons/fi";

import { REALTIME_EVENT, startRealtime } from "../Services/realtime";

// Events worth interrupting a shopper for.
const CUSTOMER_TOASTS = new Set(["order.placed", "order.status", "order.cancelled", "payment.received", "announcement"]);
// Events worth interrupting an admin for. Routine status steps only refresh the queues.
const ADMIN_TOASTS = new Set([
  "order.placed",
  "order.paid",
  "order.cancelled",
  "order.refund",
  "review.created",
  "contact.received",
]);

const toastKind = (type) => {
  if (type === "order.refund") return "error";
  if (type === "order.cancelled") return "warning";
  if (type === "order.paid" || type === "payment.received" || type === "order.status") return "success";
  return "info";
};

const showToast = (evt) => {
  toast(
    <div className="flex items-start gap-2.5">
      <FiBell className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="font-semibold">{evt.title}</p>
        <p className="text-sm opacity-80">{evt.message}</p>
      </div>
    </div>,
    { type: toastKind(evt.type), toastId: `${evt.type}-${evt.createdAt}` }
  );
};

// Mounted once in the app. Keeps a realtime connection open while the user is signed in
// and turns the events that matter into toasts. Pages listen for REALTIME_EVENT to refresh.
const RealtimeNotifications = () => {
  const { pathname } = useLocation();

  const inAdmin = pathname.startsWith("/admin");
  const useAdminSession = inAdmin && !!localStorage.getItem("adminToken");
  const tokenKey = useAdminSession ? "adminToken" : "token";
  const signedIn = !!localStorage.getItem(tokenKey);

  useEffect(() => {
    if (!signedIn) return undefined;

    const audience = useAdminSession ? "admin" : "customer";
    const toastTypes = useAdminSession ? ADMIN_TOASTS : CUSTOMER_TOASTS;

    return startRealtime({
      tokenKey,
      onEvent: (evt) => {
        window.dispatchEvent(new CustomEvent(REALTIME_EVENT, { detail: evt }));
        if (evt.audience === audience && toastTypes.has(evt.type)) showToast(evt);
      },
    });
  }, [signedIn, tokenKey, useAdminSession]);

  return null;
};

export default RealtimeNotifications;
