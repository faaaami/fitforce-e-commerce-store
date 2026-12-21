import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";

import api from "../Services/api";
import { apiError } from "../utils/format";
import AuthShell, { FormAlert, FormField } from "../Components/AuthShell";
import { Spinner } from "../Components/ui";

const resetSchema = Yup.object({
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
});

const ResetPassword = () => {
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { password: "", confirmPassword: "" },
    validationSchema: resetSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus(null);
      try {
        const res = await api.post("/auth/reset-password", { token, newPassword: values.password });
        if (res.data?.success === false) {
          setStatus(res.data.message);
          return;
        }
        toast.success("Password updated. Please sign in.");
        navigate("/login");
      } catch (err) {
        setStatus(apiError(err, "Could not reset your password. The link may have expired."));
      }
    },
  });

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 6 characters.">
      {!token ? (
        <div className="space-y-6">
          <FormAlert>This reset link is missing its token. Open the link from your email again, or request a new one.</FormAlert>
          <Link to="/login" className="btn btn-dark w-full">Back to sign in</Link>
        </div>
      ) : (
        <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
          <FormAlert>{formik.status}</FormAlert>
          <FormField formik={formik} name="password" label="New password" type="password" autoComplete="new-password" />
          <FormField formik={formik} name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" />
          <button type="submit" disabled={formik.isSubmitting} className="btn btn-dark btn-lg w-full">
            {formik.isSubmitting && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />} Update password
          </button>
        </form>
      )}
    </AuthShell>
  );
};

export default ResetPassword;
