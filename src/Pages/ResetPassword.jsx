import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import api from "../Services/api";
import Navbar from "../Components/Navbar";

const resetSchema = Yup.object({
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm your password"),
});

const ResetPassword = () => {
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validationSchema: resetSchema,

    onSubmit: async (values) => {
      setServerError("");

      try {
        const res = await api.post("/auth/reset-password", {
          token,
          newPassword: values.password,
        });

        if (res.data?.success === false) {
          setServerError(res.data.message);
          return;
        }

        toast.success("Password updated. Please log in.");
        navigate("/login");
      } catch (err) {
        const data = err.response?.data;
        setServerError(
          data?.Message ||
            data?.message ||
            "Could not reset your password. The link may have expired."
        );
      }
    },
  });

  return (
    <>
      <Navbar />

      <div className="min-h-screen flex items-center justify-center bg-black px-4">
        {!token ? (
          <div className="w-full max-w-sm bg-white rounded-2xl border-2 border-yellow-400 p-5 space-y-4 text-center">
            <h2 className="text-xl font-extrabold text-black">
              RESET PASSWORD
            </h2>
            <p className="text-sm text-black/70">
              This reset link is missing its token. Open the link from your
              reset email.
            </p>
            <Link to="/login" className="text-sm font-bold underline">
              Back to login
            </Link>
          </div>
        ) : (
          <form
            onSubmit={formik.handleSubmit}
            className="w-full max-w-sm bg-white rounded-2xl border-2 border-yellow-400 p-5 space-y-4"
          >
            <h2 className="text-xl font-extrabold text-black text-center">
              RESET PASSWORD
            </h2>

            <p className="text-center text-xs text-black/60">
              Choose a new password for your account.
            </p>

            <div>
              <input
                type="password"
                name="password"
                placeholder="New password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                className="w-full rounded-xl border-2 border-black px-3 py-2 text-sm focus:outline-none focus:border-yellow-400"
              />

              {formik.touched.password &&
                formik.errors.password && (
                  <p className="text-xs text-yellow-500 mt-1">
                    {formik.errors.password}
                  </p>
                )}
            </div>

            <div>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm new password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.confirmPassword}
                className="w-full rounded-xl border-2 border-black px-3 py-2 text-sm focus:outline-none focus:border-yellow-400"
              />

              {formik.touched.confirmPassword &&
                formik.errors.confirmPassword && (
                  <p className="text-xs text-yellow-500 mt-1">
                    {formik.errors.confirmPassword}
                  </p>
                )}
            </div>

            {serverError && (
              <p className="text-xs text-red-600 text-center">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="w-full bg-black text-yellow-400 font-bold rounded-xl py-2 hover:bg-yellow-400 hover:text-black transition disabled:opacity-60"
            >
              {formik.isSubmitting ? "SAVING..." : "RESET PASSWORD"}
            </button>
          </form>
        )}
      </div>
    </>
  );
};

export default ResetPassword;
