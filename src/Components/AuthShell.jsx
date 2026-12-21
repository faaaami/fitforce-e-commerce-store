import React from "react";
import { FiHeart, FiMapPin, FiPackage, FiTruck } from "react-icons/fi";

const PERKS = [
  { icon: FiPackage, text: "Track every order in one place" },
  { icon: FiMapPin, text: "Save addresses for faster checkout" },
  { icon: FiHeart, text: "Keep a wishlist across devices" },
  { icon: FiTruck, text: "Free delivery on every order" },
];

/** Two-column layout used by login, signup and password reset. */
const AuthShell = ({ title, subtitle, children }) => (
  <div className="container-x py-8 sm:py-14">
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-lg border border-neutral-200 lg:grid-cols-2">
      <div className="bg-white p-6 sm:p-10">
        <h1 className="heading-display text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-neutral-600">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex">
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-brand/10" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Why sign in</p>
          <h2 className="heading-display mt-3 text-4xl">
            Your training,
            <br /> your <span className="text-brand">store.</span>
          </h2>
        </div>
        <ul className="relative space-y-4">
          {PERKS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-neutral-200">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-brand">
                <Icon className="h-4 w-4" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  </div>
);

export const FormField = ({ formik, name, label, type = "text", autoComplete, right }) => {
  const error = formik.touched[name] && formik.errors[name];
  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={name} className="field-label">{label}</label>
        {right}
      </div>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={formik.values[name]}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        aria-invalid={!!error}
        className={`field ${error ? "field-invalid" : ""}`}
      />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
};

export const FormAlert = ({ children, tone = "error" }) =>
  children ? (
    <div
      role="alert"
      className={`rounded-md px-4 py-3 text-sm ${tone === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`}
    >
      {children}
    </div>
  ) : null;

export default AuthShell;
