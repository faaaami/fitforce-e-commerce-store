import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";

import api from "../Services/api";
import { useAuth } from "../Contexts/AuthContext";
import { loginSchema } from "../Validations/authSchema";
import { apiError } from "../utils/format";
import AuthShell, { FormAlert, FormField } from "../Components/AuthShell";
import { Spinner } from "../Components/ui";

const ForgotPassword = ({ initialEmail, onBack }) => {
  const [sent, setSent] = useState(false);
  const formik = useFormik({
    initialValues: { email: initialEmail || "" },
    validationSchema: Yup.object({ email: Yup.string().email("Enter a valid email").required("Email is required") }),
    onSubmit: async ({ email }, { setStatus }) => {
      setStatus(null);
      try {
        await api.post("/auth/forgot-password", { email });
        setSent(true);
      } catch (err) {
        setStatus(apiError(err, "Couldn't send the reset link. Please try again."));
      }
    },
  });

  return (
    <AuthShell title="Reset your password" subtitle="We'll email you a link to choose a new password.">
      {sent ? (
        <div className="space-y-6">
          <FormAlert tone="success">
            If an account exists for <strong>{formik.values.email}</strong>, a reset link is on its way. Check your inbox and spam folder.
          </FormAlert>
          <button type="button" onClick={onBack} className="btn btn-dark w-full">Back to sign in</button>
        </div>
      ) : (
        <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
          <FormAlert>{formik.status}</FormAlert>
          <FormField formik={formik} name="email" label="Email address" type="email" autoComplete="email" />
          <button type="submit" disabled={formik.isSubmitting} className="btn btn-dark btn-lg w-full">
            {formik.isSubmitting && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />} Send reset link
          </button>
          <button type="button" onClick={onBack} className="w-full text-center text-sm font-medium text-neutral-600 hover:text-ink">
            Back to sign in
          </button>
        </form>
      )}
    </AuthShell>
  );
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [forgot, setForgot] = useState(false);

  const formik = useFormik({
    initialValues: { email: location.state?.email || "", password: "" },
    validationSchema: loginSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus(null);
      try {
        const res = await api.post("/auth/login", { email: values.email, password: values.password });
        if (!res.data.success) {
          setStatus(res.data.message || "Login failed");
          return;
        }
        login(res.data.data);
        toast.success("Welcome back!");
        const from = location.state?.from;
        navigate(from && from !== "/login" ? from : "/", { replace: true, state: location.state?.fromState });
      } catch (err) {
        setStatus(
          err.response?.status === 401 ? "Incorrect email or password." : apiError(err, "Login failed. Please try again.")
        );
      }
    },
  });

  if (forgot) return <ForgotPassword initialEmail={formik.values.email} onBack={() => setForgot(false)} />;

  return (
    <AuthShell title="Sign in" subtitle="Welcome back. Sign in to check out, track orders and use your wishlist.">
      <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
        <FormAlert>{formik.status}</FormAlert>
        <FormField formik={formik} name="email" label="Email address" type="email" autoComplete="email" />
        <FormField
          formik={formik}
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          right={
            <button type="button" onClick={() => setForgot(true)} className="mb-1.5 text-sm font-medium text-neutral-600 underline underline-offset-4 hover:text-ink">
              Forgot password?
            </button>
          }
        />
        <button type="submit" disabled={formik.isSubmitting} className="btn btn-dark btn-lg w-full">
          {formik.isSubmitting && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />} Sign in
        </button>
      </form>
      <p className="mt-8 border-t border-neutral-200 pt-6 text-center text-sm text-neutral-600">
        New to FitForce?{" "}
        <Link to="/signin" state={location.state} className="link">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
};

export default Login;
