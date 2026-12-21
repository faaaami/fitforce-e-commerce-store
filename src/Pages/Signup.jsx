import React from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import api from "../Services/api";
import { signupSchema } from "../Validations/authSchema";
import Navbar from "../Components/Navbar";

const Signup = () => {
  const navigate = useNavigate();

const formik = useFormik({
  initialValues: {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "", // fixed
  },

  validationSchema: signupSchema,

  onSubmit: async (values) => {
    try {
      const payload = {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
      };

      const res = await api.post("/auth/register", payload);

      console.log("Response:", res.data);

      if (res.data?.success === false) {
        alert(res.data.message);
        return;
      }

      alert("Registration Successful");
      console.log("done");
      navigate("/login");
    } catch (err) {
      console.log("Signup error:", err);

      const data = err.response?.data;

      if (data?.Message) {
        alert(data.Message);
        return;
      }

      if (data?.errors) {
        const messages = Object.values(data.errors)
          .flat()
          .join("\n");

        alert(messages);
        return;
      }

      if (data?.title) {
        alert(data.title);
        return;
      }

      alert("Something went wrong. Please try again.");
    }
  },
});

  return (
    <>
      <Navbar />

      <div className="min-h-screen flex items-center justify-center bg-black px-4">
        <form
          onSubmit={formik.handleSubmit}
          className="w-full max-w-sm bg-white rounded-2xl border-2 border-yellow-400 p-5 space-y-3"
        >
          <h2 className="text-xl font-extrabold text-black text-center">
            SIGN UP
          </h2>

          <p className="text-center text-xs text-black/60">
            Create your account
          </p>

          {/* FIRST NAME */}
          <input
            type="text"
            name="firstName"
            placeholder="First Name"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.firstName}
            className="w-full rounded-xl border-2 border-black px-3 py-2 text-sm"
          />
          {formik.touched.firstName && formik.errors.firstName && (
            <p className="text-xs text-red-500">
              {formik.errors.firstName}
            </p>
          )}

          {/* LAST NAME */}
          <input
            type="text"
            name="lastName"
            placeholder="Last Name"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.lastName}
            className="w-full rounded-xl border-2 border-black px-3 py-2 text-sm"
          />
          {formik.touched.lastName && formik.errors.lastName && (
            <p className="text-xs text-red-500">
              {formik.errors.lastName}
            </p>
          )}

          {/* EMAIL */}
          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.email}
            className="w-full rounded-xl border-2 border-black px-3 py-2 text-sm"
          />
          {formik.touched.email && formik.errors.email && (
            <p className="text-xs text-red-500">
              {formik.errors.email}
            </p>
          )}

          {/* PASSWORD */}
          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.password}
            className="w-full rounded-xl border-2 border-black px-3 py-2 text-sm"
          />
          {formik.touched.password && formik.errors.password && (
            <p className="text-xs text-red-500">
              {formik.errors.password}
            </p>
          )}
{/* confirm password */}
        <input
  type="password"
  name="confirmPassword"
  placeholder="Confirm Password"
  onChange={formik.handleChange}
  onBlur={formik.handleBlur}
  value={formik.values.confirmPassword}
  className="w-full rounded-xl border-2 border-black px-3 py-2 text-sm"
/>

{formik.touched.confirmPassword &&
  formik.errors.confirmPassword && (
    <p className="text-xs text-red-500">
      {formik.errors.confirmPassword}
    </p>
)}
            

          {/* BUTTON */}
          <button
            type="submit"
            className="w-full bg-black text-yellow-400 py-2 rounded-xl font-bold"
          >
            CREATE ACCOUNT
          </button>

          {/* LOGIN */}
          <p className="text-center text-xs">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              className="cursor-pointer font-bold"
            >
              Login
            </span>
          </p>
        </form>
      </div>
    </>
  );
};

export default Signup;