import React, { useState, useEffect } from "react";
import api from "../../Services/api";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
    orders: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/admin/dashboard");

      setStats(res.data.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // Loading UI
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-lg">
        Loading dashboard...
      </div>
    );
  }

  // BAR CHART (Overview)
  const barData = {
    labels: ["Users", "Orders", "Products"],
    datasets: [
      {
        label: "Overview",
        data: [
          stats.totalUsers,
          stats.totalOrders,
          stats.totalProducts,
        ],
        backgroundColor: ["#000", "#facc15", "#000"],
        borderRadius: 10,
      },
    ],
  };

  // LINE CHART (Revenue)
  const lineData = {
    labels: stats.orders?.map((_, i) => `Order ${i + 1}`),
    datasets: [
      {
        label: "Revenue",
        data: stats.orders?.map((o) => o.total || 0),
        borderColor: "#facc15",
        backgroundColor: "#facc15",
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">
          Admin <span className="text-yellow-500">Dashboard</span>
        </h1>
        <p className="text-gray-500">
          Overview of your store performance
        </p>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">

        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-gray-500">Users</h3>
          <p className="text-3xl font-bold">
            {stats.totalUsers}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-gray-500">Orders</h3>
          <p className="text-3xl font-bold">
            {stats.totalOrders}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-gray-500">Products</h3>
          <p className="text-3xl font-bold">
            {stats.totalProducts}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-gray-500">Revenue</h3>
          <p className="text-3xl font-bold text-green-600">
            ₹{stats.totalRevenue}
          </p>
        </div>

      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="font-bold mb-4">Overview</h2>
          <Bar data={barData} />
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="font-bold mb-4">Revenue Trend</h2>
          <Line data={lineData} />
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;