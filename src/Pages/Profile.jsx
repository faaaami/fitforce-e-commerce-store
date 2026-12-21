import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiLock, FiLogOut, FiMapPin, FiPackage, FiPlus, FiTrash2, FiUser } from "react-icons/fi";

import api from "../Services/api";
import { useAuth } from "../Contexts/AuthContext";
import { apiError, formatDate, formatPrice, shortId } from "../utils/format";
import AddressForm from "../Components/AddressForm";
import { EmptyState, PageLoader, Spinner, StatusBadge } from "../Components/ui";

const TABS = [
  { id: "orders", label: "Orders", icon: FiPackage },
  { id: "addresses", label: "Addresses", icon: FiMapPin },
  { id: "details", label: "Profile details", icon: FiUser },
  { id: "security", label: "Password", icon: FiLock },
];

/* ---------------- Orders ---------------- */
const OrdersTab = () => {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api
      .get("/order")
      .then((res) => {
        const list = res.data.data || [];
        setOrders([...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      })
      .catch((err) => {
        toast.error(apiError(err, "Couldn't load your orders"));
        setOrders([]);
      });
  }, []);

  if (!orders) return <PageLoader label="Loading orders…" />;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={FiPackage}
        title="No orders yet"
        text="When you place an order it will show up here."
        action={<Link to="/products" className="btn btn-dark">Start shopping</Link>}
      />
    );
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="hidden bg-surface text-xs uppercase tracking-wide text-neutral-500 sm:table-header-group">
          <tr>
            <th className="px-5 py-3 font-semibold">Order</th>
            <th className="px-5 py-3 font-semibold">Date</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Total</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {orders.map((o) => (
            <tr key={o.id} className="grid grid-cols-2 gap-1 px-5 py-4 sm:table-row sm:p-0">
              <td className="font-semibold sm:px-5 sm:py-4">#{shortId(o.id)}</td>
              <td className="text-right text-neutral-600 sm:px-5 sm:py-4 sm:text-left">{formatDate(o.createdAt)}</td>
              <td className="sm:px-5 sm:py-4"><StatusBadge status={o.status} customer /></td>
              <td className="text-right font-semibold sm:px-5 sm:py-4">{formatPrice(o.totalPrice)}</td>
              <td className="col-span-2 pt-2 sm:px-5 sm:py-4 sm:text-right">
                <Link to={`/orderdetails/${o.id}`} className="btn btn-outline btn-sm w-full sm:w-auto">
                  View details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* ---------------- Addresses ---------------- */
const AddressesTab = () => {
  const [addresses, setAddresses] = useState(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/address");
      setAddresses(res.data.data || []);
    } catch (err) {
      toast.error(apiError(err, "Couldn't load your addresses"));
      setAddresses([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id) => {
    if (!window.confirm("Delete this address?")) return;
    setDeleting(id);
    try {
      await api.delete(`/address/${id}`);
      toast.success("Address deleted");
      await load();
    } catch (err) {
      toast.error(apiError(err, "Couldn't delete the address"));
    } finally {
      setDeleting(null);
    }
  };

  if (!addresses) return <PageLoader label="Loading addresses…" />;

  return (
    <div className="space-y-4">
      {adding ? (
        <div className="card p-5 sm:p-6">
          <h3 className="mb-5 font-semibold">New address</h3>
          <AddressForm
            onSaved={async () => {
              setAdding(false);
              await load();
            }}
            onCancel={() => setAdding(false)}
          />
        </div>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="btn btn-outline">
          <FiPlus className="h-4 w-4" /> Add a new address
        </button>
      )}

      {addresses.length === 0 && !adding ? (
        <EmptyState icon={FiMapPin} title="No saved addresses" text="Save an address to check out faster." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="card flex flex-col p-5">
              <p className="flex items-center gap-2 font-semibold">
                {a.fullName}
                {a.isDefault && <span className="badge bg-brand text-ink">Default</span>}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {a.addressLine}
                <br />
                {a.city}, {a.state} {a.postalCode}
              </p>
              <p className="mt-2 text-sm text-neutral-600">Phone: {a.phoneNumber}</p>
              <button
                type="button"
                onClick={() => remove(a.id)}
                disabled={deleting === a.id}
                className="mt-4 flex items-center gap-1.5 self-start text-sm font-medium text-neutral-600 hover:text-red-600"
              >
                {deleting === a.id ? <Spinner className="h-4 w-4" /> : <FiTrash2 className="h-4 w-4" />} Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* ---------------- Profile details ---------------- */
const DetailsTab = ({ profile, onUpdated }) => {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ firstName: profile?.firstName || "", lastName: profile?.lastName || "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    setError("");
    if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) {
      setError("First and last name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      await api.put("/profile", { firstName: form.firstName.trim(), lastName: form.lastName.trim() });
      login({ ...user, name: form.firstName.trim() });
      toast.success("Profile updated");
      onUpdated();
    } catch (err) {
      setError(apiError(err, "Couldn't update your profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="card max-w-xl space-y-5 p-5 sm:p-6">
      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="field-label">First name</label>
          <input id="firstName" className="field" value={form.firstName} autoComplete="given-name" onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
        </div>
        <div>
          <label htmlFor="lastName" className="field-label">Last name</label>
          <input id="lastName" className="field" value={form.lastName} autoComplete="family-name" onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
        </div>
      </div>
      <div>
        <label htmlFor="email" className="field-label">Email address</label>
        <input id="email" className="field bg-surface text-neutral-500" value={profile?.email || user?.email || ""} disabled />
        <p className="mt-1 text-xs text-neutral-500">Contact us to change the email on your account.</p>
      </div>
      <button type="submit" disabled={saving} className="btn btn-dark">
        {saving && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />} Save changes
      </button>
    </form>
  );
};

/* ---------------- Password ---------------- */
const SecurityTab = () => {
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (pwForm.newPassword.length < 6) return setError("New password must be at least 6 characters.");
    if (pwForm.newPassword !== pwForm.confirmPassword) return setError("Passwords do not match.");

    setSaving(true);
    try {
      await api.put("/profile/change-password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success("Password changed");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(apiError(err, "Could not change your password."));
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, autoComplete) => (
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      <input
        id={name}
        type="password"
        required
        autoComplete={autoComplete}
        value={pwForm[name]}
        onChange={(e) => setPwForm({ ...pwForm, [name]: e.target.value })}
        className="field"
      />
    </div>
  );

  return (
    <form onSubmit={submit} className="card max-w-xl space-y-5 p-5 sm:p-6">
      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {field("currentPassword", "Current password", "current-password")}
      {field("newPassword", "New password", "new-password")}
      {field("confirmPassword", "Confirm new password", "new-password")}
      <button type="submit" disabled={saving} className="btn btn-dark">
        {saving && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />} Update password
      </button>
    </form>
  );
};

/* ---------------- Page ---------------- */
const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [version, setVersion] = useState(0);

  const hashTab = location.hash.slice(1);
  const tab = TABS.some((t) => t.id === hashTab) ? hashTab : "orders";

  useEffect(() => {
    api
      .get("/profile")
      .then((res) => setProfile(res.data.data))
      .catch((err) => console.error("Profile load failed", err));
  }, [version]);

  const firstName = profile?.firstName || user?.name || "";
  const email = profile?.email || user?.email || "";

  return (
    <div className="container-x py-8 sm:py-10">
      <div className="flex flex-wrap items-center gap-4 border-b border-neutral-200 pb-6">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ink font-display text-2xl font-bold uppercase text-brand">
          {(firstName || email || "?").charAt(0)}
        </span>
        <div>
          <h1 className="heading-display text-4xl">Hi, {firstName || "there"}</h1>
          <p className="text-sm text-neutral-500">{email}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Account" className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
          {TABS.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              to={`/profile#${id}`}
              replace
              aria-current={tab === id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                tab === id ? "bg-ink text-white" : "text-neutral-700 hover:bg-surface"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-surface hover:text-red-600 lg:mt-4 lg:border-t lg:border-neutral-200 lg:pt-4"
          >
            <FiLogOut className="h-4 w-4" /> Sign out
          </button>
        </nav>

        <section id={tab} aria-label={TABS.find((t) => t.id === tab)?.label}>
          <h2 className="mb-5 text-xl font-semibold">{TABS.find((t) => t.id === tab)?.label}</h2>
          {tab === "orders" && <OrdersTab />}
          {tab === "addresses" && <AddressesTab />}
          {tab === "details" && (profile ? <DetailsTab key={version} profile={profile} onUpdated={() => setVersion((v) => v + 1)} /> : <PageLoader />)}
          {tab === "security" && <SecurityTab />}
        </section>
      </div>
    </div>
  );
};

export default Profile;
