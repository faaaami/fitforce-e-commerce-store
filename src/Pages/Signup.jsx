import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { toast } from "react-toastify";

import api from "../Services/api";
import { signupSchema } from "../Validations/authSchema";
import { apiError } from "../utils/format";
import AuthShell, { FormAlert, FormField } from "../Components/AuthShell";
import { Spinner } from "../Components/ui";

const Signup = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const formik = useFormik({
    initialValues: { firstName: "", lastName: "", email: "", password: "", confirmPassword: "" },
    validationSchema: signupSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus(null);
      try {
        const res = await api.post("/auth/register", {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          password: values.password,
        });
        if (res.data?.success === false) {
          setStatus(res.data.message);
          return;
        }
        toast.success("Account created. Please sign in.");
        navigate("/login", { state: { ...location.state, email: values.email.trim() } });
      } catch (err) {
        setStatus(apiError(err, "Registration failed. Please try again."));
      }
    },
  });

  return (
    <AuthShell title="Create account" subtitle="It takes less than a minute.">
      <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
        <FormAlert>{formik.status}</FormAlert>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField formik={formik} name="firstName" label="First name" autoComplete="given-name" />
          <FormField formik={formik} name="lastName" label="Last name" autoComplete="family-name" />
        </div>
        <FormField formik={formik} name="email" label="Email address" type="email" autoComplete="email" />
        <FormField formik={formik} name="password" label="Password" type="password" autoComplete="new-password" />
        <FormField formik={formik} name="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" />
        <button type="submit" disabled={formik.isSubmitting} className="btn btn-dark btn-lg w-full">
          {formik.isSubmitting && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />} Create account
        </button>
      </form>
      <p className="mt-8 border-t border-neutral-200 pt-6 text-center text-sm text-neutral-600">
        Already have an account?{" "}
        <Link to="/login" state={location.state} className="link">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
};

export default Signup;
