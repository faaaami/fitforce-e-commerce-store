import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiBox, FiDollarSign, FiShoppingCart, FiUsers } from "react-icons/fi";
import { CategoryScale, Chart as ChartJS, Filler, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";
import { Line } from "react-chartjs-2";

import api from "../../Services/api";
import { formatDate, formatPrice, shortId } from "../../utils/format";
import { StatusBadge, PageLoader } from "../../Components/ui";
import { AdminHeader, Panel, StatTile } from "../AdminUI";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((res) => setStats(res.data.data))
      .catch((err) => {
        console.error("Dashboard failed", err);
        setStats({ totalUsers: 0, totalOrders: 0, totalProducts: 0, totalRevenue: 0, orders: [] });
      });
    api
      .get("/admin/orders")
      .then((res) => {
        const list = res.data?.data || [];
        setOrders([...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      })
      .catch(() => {});
  }, []);

  const recent = orders.slice(0, 6);
  // Cancelled orders don't count as revenue.
  const live = useMemo(() => orders.filter((o) => o.status !== "Cancelled"), [orders]);
  const revenue = orders.length ? live.reduce((s, o) => s + (o.total || 0), 0) : stats?.totalRevenue || 0;

  // Revenue per day: the dashboard's chart data, or the order list when that is empty.
  const series = useMemo(() => {
    const byDay = new Map();
    const points = stats?.orders?.length ? stats.orders : live.map((o) => ({ date: o.createdAt, total: o.total }));
    points.forEach((o) => {
      const day = new Date(o.date).toISOString().slice(0, 10);
      byDay.set(day, (byDay.get(day) || 0) + (o.total || 0));
    });
    return [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-30);
  }, [stats, live]);

  if (!stats) return <PageLoader label="Loading dashboard…" />;

  const chartData = {
    labels: series.map(([d]) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })),
    datasets: [
      {
        label: "Revenue",
        data: series.map(([, v]) => v),
        borderColor: "#0a0a0a",
        backgroundColor: "rgba(250, 204, 21, 0.35)",
        pointBackgroundColor: "#0a0a0a",
        fill: true,
        tension: 0.3,
      },
    ],
  };

  return (
    <>
      <AdminHeader title="Dashboard" subtitle="How the store is doing" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Revenue (excl. cancelled)" value={formatPrice(revenue)} icon={FiDollarSign} accent />
        <StatTile label="Orders" value={stats.totalOrders} icon={FiShoppingCart} />
        <StatTile label="Customers" value={stats.totalUsers} icon={FiUsers} />
        <StatTile label="Products" value={stats.totalProducts} icon={FiBox} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel className="p-5">
          <h2 className="font-semibold">Revenue by day</h2>
          <p className="text-xs text-neutral-500">Last 30 days with orders</p>
          <div className="mt-4 h-72">
            {series.length ? (
              <Line
                data={chartData}
                options={{
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => formatPrice(c.parsed.y) } } },
                  scales: { y: { ticks: { callback: (v) => formatPrice(v) }, grid: { color: "#f0f0f0" } }, x: { grid: { display: false } } },
                }}
              />
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-neutral-500">No orders yet</p>
            )}
          </div>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
            <h2 className="font-semibold">Recent orders</h2>
            <Link to="/admin/orders" className="text-sm font-medium underline underline-offset-4">View all</Link>
          </div>
          <ul className="divide-y divide-neutral-100">
            {recent.length === 0 && <li className="px-5 py-10 text-center text-sm text-neutral-500">No orders yet</li>}
            {recent.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium">#{shortId(o.id)} · {o.userSnapshot?.name || "Customer"}</p>
                  <p className="text-xs text-neutral-500">{formatDate(o.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusBadge status={o.status} />
                  <span className="w-20 text-right font-semibold">{formatPrice(o.total)}</span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
};

export default AdminDashboard;
