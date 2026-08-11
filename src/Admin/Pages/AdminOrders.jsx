import React, { useEffect, useState } from "react";
import api from "../../Services/api";
import { RiTruckLine, RiCheckboxCircleLine, RiCloseCircleLine, RiLoader4Line, RiFileList3Line } from "react-icons/ri";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/admin/orders");
      const data = res.data?.data || res.data || [];
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Error fetching orders:", error);
    }
  };

  const stats = {
    total: orders.length,
    delivered: orders.filter(o => String(o.status).toLowerCase().includes("deliver")).length,
    shipped: orders.filter(o => String(o.status).toLowerCase().includes("ship")).length,
    cancelled: orders.filter(o => String(o.status).toLowerCase().includes("cancel")).length,
    processing: orders.filter(o => ["placed", "processing"].includes(String(o.status).toLowerCase())).length,
  };

  // Sorting & Pagination Logic
  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const totalPages = Math.ceil(sortedOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOrders = sortedOrders.slice(startIndex, startIndex + itemsPerPage);

  const goToNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const goToPrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

  const getStatusStyle = (status = "Placed") => {
    const s = String(status).toLowerCase();
    // Using your theme: Black, Yellow, White/Gray
    if (s.includes("cancel")) return "bg-gray-100 text-black border-gray-300";
    if (s.includes("deliver")) return "bg-black text-yellow-400 border-black";
    if (s.includes("ship")) return "bg-gray-200 text-black border-gray-400";
    return "bg-yellow-400 text-black border-yellow-500";
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, null, { params: { status: newStatus } });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (error) {
      alert("Failed to update status");
    }
  };

  return (
    <div className="p-6 bg-[#F9FAFB] min-h-screen">
      
      {/* DASHBOARD STATS - Premium Theme */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        {[
          { label: "Total", count: stats.total, icon: <RiFileList3Line /> },
          { label: "Processing", count: stats.processing, icon: <RiLoader4Line /> },
          { label: "Shipped", count: stats.shipped, icon: <RiTruckLine /> },
          { label: "Delivered", count: stats.delivered, icon: <RiCheckboxCircleLine /> },
          { label: "Cancelled", count: stats.cancelled, icon: <RiCloseCircleLine /> },
        ].map((item, idx) => (
          <div key={idx} className="bg-black text-yellow-400 p-5 rounded-2xl shadow-xl flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
              <h3 className="text-2xl font-black mt-1">{item.count}</h3>
            </div>
            <div className="text-2xl opacity-50">{item.icon}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h1 className="text-xl font-extrabold text-black uppercase tracking-tight">Manage Orders</h1>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-500 text-[10px] uppercase tracking-widest">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedOrders.map((order) => (
                <tr key={order.id} className="hover:bg-yellow-50/50 transition-colors cursor-pointer" onClick={() => setActiveOrder(order)}>
                  <td className="p-4 font-bold text-black">#{String(order.id).slice(-6)}</td>
                  <td className="p-4 text-sm font-medium">{order.userSnapshot?.name || "Customer"}</td>
                  <td className="p-4 text-sm text-gray-500">{order.items?.length || 0}</td>
                  <td className="p-4 font-black">₹{order.totalPrice || 0}</td>
                  <td className="p-4 text-right">
                    <select
                      value={order.status || "Placed"}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border cursor-pointer outline-none ${getStatusStyle(order.status)}`}
                    >
                      {["Placed", "Processing", "Shipped", "Delivered", "Cancelled"].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls */}
      {sortedOrders.length > 0 && (
        <div className="flex justify-between items-center mt-6 px-4">
          <p className="text-sm text-gray-500">
            Showing <span className="font-bold text-gray-900">{startIndex + 1}</span> to <span className="font-bold text-gray-900">{Math.min(startIndex + itemsPerPage, sortedOrders.length)}</span> of <span className="font-bold text-gray-900">{sortedOrders.length}</span> entries
          </p>
          
          <div className="flex gap-2">
            <button
              onClick={goToPrevPage}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-200 bg-white rounded-xl text-sm font-bold text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Previous
            </button>
            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-4 py-2 border border-gray-200 bg-white rounded-xl text-sm font-bold text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;