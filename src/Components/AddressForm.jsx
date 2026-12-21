import React, { useState } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import { apiError } from "../utils/format";
import { Spinner } from "./ui";

const EMPTY = {
  fullName: "",
  phoneNumber: "",
  addressLine: "",
  city: "",
  state: "",
  postalCode: "",
  isDefault: false,
};

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];

const validate = (f) => {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Enter the recipient's full name";
  if (!/^[6-9]\d{9}$/.test(f.phoneNumber.replace(/\D/g, "").slice(-10)) || f.phoneNumber.replace(/\D/g, "").length < 10)
    e.phoneNumber = "Enter a valid 10-digit mobile number";
  if (f.addressLine.trim().length < 5) e.addressLine = "Enter house number, street and area";
  if (f.city.trim().length < 2) e.city = "Enter a city";
  if (!f.state) e.state = "Choose a state";
  if (!/^\d{6}$/.test(f.postalCode.trim())) e.postalCode = "Enter a 6-digit PIN code";
  return e;
};

const Field = ({ label, name, error, children }) => (
  <div>
    <label htmlFor={`addr-${name}`} className="field-label">{label}</label>
    {children}
    {error && <p className="field-error">{error}</p>}
  </div>
);

/** Creates an address with POST /address. Calls onSaved() after it is stored. */
const AddressForm = ({ onSaved, onCancel, submitLabel = "Save address" }) => {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await api.post("/address", {
        ...form,
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.replace(/\D/g, "").slice(-10),
        addressLine: form.addressLine.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
      });
      toast.success("Address saved");
      setForm(EMPTY);
      await onSaved?.();
    } catch (err) {
      toast.error(apiError(err, "Couldn't save the address"));
    } finally {
      setSaving(false);
    }
  };

  const input = (name, props = {}) => (
    <input
      id={`addr-${name}`}
      name={name}
      value={form[name]}
      onChange={change}
      aria-invalid={!!errors[name]}
      className={`field ${errors[name] ? "field-invalid" : ""}`}
      {...props}
    />
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" name="fullName" error={errors.fullName}>
        {input("fullName", { autoComplete: "name" })}
      </Field>
      <Field label="Mobile number" name="phoneNumber" error={errors.phoneNumber}>
        {input("phoneNumber", { autoComplete: "tel", inputMode: "tel", placeholder: "10-digit mobile number" })}
      </Field>
      <div className="sm:col-span-2">
        <Field label="Address" name="addressLine" error={errors.addressLine}>
          <textarea
            id="addr-addressLine"
            name="addressLine"
            rows={2}
            value={form.addressLine}
            onChange={change}
            autoComplete="street-address"
            placeholder="House no., building, street, area"
            aria-invalid={!!errors.addressLine}
            className={`field ${errors.addressLine ? "field-invalid" : ""}`}
          />
        </Field>
      </div>
      <Field label="City" name="city" error={errors.city}>
        {input("city", { autoComplete: "address-level2" })}
      </Field>
      <Field label="PIN code" name="postalCode" error={errors.postalCode}>
        {input("postalCode", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 })}
      </Field>
      <div className="sm:col-span-2">
        <Field label="State" name="state" error={errors.state}>
          <select
            id="addr-state"
            name="state"
            value={form.state}
            onChange={change}
            aria-invalid={!!errors.state}
            className={`field ${errors.state ? "field-invalid" : ""}`}
          >
            <option value="">Select state</option>
            {STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
        <input type="checkbox" name="isDefault" checked={form.isDefault} onChange={change} className="h-4 w-4 accent-ink" />
        Make this my default address
      </label>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" disabled={saving} className="btn btn-dark">
          {saving && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />} {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn btn-ghost">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default AddressForm;
