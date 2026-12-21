import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../Services/api";
import { apiError } from "../utils/format";
import { isAdminRole } from "./Context/AdminAuth";
import { Spinner } from "../Components/ui";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) {
      setError("Enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const response = await api.post("/auth/login", { email: form.email, password: form.password });
      const user = response.data.data;
      if (!isAdminRole(user?.role)) {
        setError("This account doesn't have admin access.");
        return;
      }
      localStorage.setItem("adminToken", user.accessToken);
      localStorage.setItem("adminUser", JSON.stringify(user));
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err?.response?.status === 401 ? "Incorrect email or password." : apiError(err, "Sign in failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded bg-brand font-display text-2xl font-extrabold text-ink">F</span>
          <span className="font-display text-3xl font-extrabold uppercase tracking-tight text-white">
            Fit<span className="text-brand">Force</span>
          </span>
        </div>
        <form onSubmit={handleSubmit} className="rounded-lg bg-white p-6 sm:p-8">
          <h1 className="text-xl font-semibold">Admin sign in</h1>
          <p className="mt-1 text-sm text-neutral-500">For store staff only.</p>
          {error && <p role="alert" className="mt-5 rounded-md bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="email" className="field-label">Email</label>
              <input id="email" name="email" type="email" autoComplete="username" value={form.email} onChange={handleChange} className="field" />
            </div>
            <div>
              <label htmlFor="password" className="field-label">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} className="field" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg mt-6 w-full">
            {loading && <Spinner className="h-4 w-4" />} Sign in
          </button>
        </form>
        <p className="mt-6 text-center text-sm">
          <Link to="/" className="text-neutral-400 hover:text-white">← Back to store</Link>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
