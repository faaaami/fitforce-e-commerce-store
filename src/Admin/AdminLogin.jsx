import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Services/api";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      alert("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: form.email,
        password: form.password,
      });

      const user = response.data.data;

      if (
        user.role !== "admin" &&
        user.role !== "superadmin"
      ) {
        alert("Access denied");
        return;
      }

      localStorage.setItem(
        "adminToken",
        user.accessToken
      );

      localStorage.setItem(
        "adminUser",
        JSON.stringify(user)
      );

      navigate("/admin/dashboard");
    } catch (err) {
      console.log(err);

      alert(
        err?.response?.data?.message ||
          "Invalid credentials"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">

        <div className="bg-black py-8 px-6 text-center">
          <h1 className="text-4xl font-extrabold text-yellow-400">
            FITFORCE
          </h1>

          <p className="text-gray-300 mt-2">
            Admin Control Panel
          </p>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-center mb-2">
            Admin Login
          </h2>

          <p className="text-center text-gray-500 mb-8">
            Sign in to access dashboard
          </p>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <div>
              <label className="block text-sm font-semibold mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@example.com"
                className="
                  w-full
                  px-4
                  py-3
                  border
                  border-gray-300
                  rounded-xl
                  focus:outline-none
                  focus:ring-2
                  focus:ring-yellow-400
                "
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="
                  w-full
                  px-4
                  py-3
                  border
                  border-gray-300
                  rounded-xl
                  focus:outline-none
                  focus:ring-2
                  focus:ring-yellow-400
                "
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                bg-black
                text-yellow-400
                py-3
                rounded-xl
                font-bold
                hover:bg-yellow-400
                hover:text-black
                transition-all
              "
            >
              {loading
                ? "Signing In..."
                : "Login"}
            </button>
          </form>

          <button
            onClick={() => navigate("/")}
            className="
              w-full
              mt-5
              text-gray-500
              hover:text-black
              transition
            "
          >
            ← Back To Store
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;