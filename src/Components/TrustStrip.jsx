import React from "react";
import { FiCreditCard, FiRefreshCw, FiShield, FiTruck } from "react-icons/fi";

const ITEMS = [
  { icon: FiTruck, title: "Free delivery", text: "On every order, no minimum" },
  { icon: FiShield, title: "100% authentic", text: "Sourced from brands & distributors" },
  { icon: FiCreditCard, title: "Secure payments", text: "UPI, cards & cash on delivery" },
  { icon: FiRefreshCw, title: "Easy cancellation", text: "Cancel online while an order is pending" },
];

const TrustStrip = ({ compact = false }) => (
  <ul className={`grid ${compact ? "gap-4" : "grid-cols-2 gap-px overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 lg:grid-cols-4"}`}>
    {ITEMS.map(({ icon: Icon, title, text }) => (
      <li key={title} className={`flex items-center gap-3 bg-white ${compact ? "" : "px-4 py-4 sm:px-5"}`}>
        <Icon className="h-6 w-6 shrink-0 text-ink" strokeWidth={1.6} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="text-xs text-neutral-500">{text}</p>
        </div>
      </li>
    ))}
  </ul>
);

export default TrustStrip;
