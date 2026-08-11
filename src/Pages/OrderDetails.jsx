import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../Components/Navbar";
import api from "../Services/api";
import { toast } from "react-toastify";
import { 
  RiArrowLeftLine, 
  RiShoppingBag3Line, 
  RiCalendarEventLine, 
  RiBankCardLine,
  RiCloseCircleLine,
  RiCheckboxCircleLine,
  RiTimeLine,
  RiErrorWarningLine
} from "react-icons/ri";

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const res = await api.get(`/order/${id}`);
      setOrder(res.data.data);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load order");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      await api.post(`/order/${id}/cancel`);
      toast.success("Order cancelled successfully");
      loadOrder();
    } catch (err) {
      console.log(err);
      toast.error(err?.response?.data?.message || "Failed to cancel order");
    }
  };

  // Helper for status badge styling
  const getStatusDisplay = (status) => {
    if (status === "Cancelled") {
      return {
        color: "bg-red-50 text-red-600 border-red-200",
        icon: <RiCloseCircleLine className="text-lg" />
      };
    }
    if (status === "Delivered") {
      return {
        color: "bg-green-50 text-green-600 border-green-200",
        icon: <RiCheckboxCircleLine className="text-lg" />
      };
    }
    return {
      color: "bg-yellow-50 text-yellow-700 border-yellow-200",
      icon: <RiTimeLine className="text-lg" />
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)]">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-yellow-400 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 font-medium">Loading Order Details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)]">
          <div className="bg-white p-10 rounded-[1.5rem] shadow-sm border border-gray-100 text-center max-w-md w-full mx-4">
            <RiErrorWarningLine className="text-5xl text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
            <p className="text-gray-500 mb-8">We couldn't find the details for this order.</p>
            <button
              onClick={() => navigate("/profile")}
              className="w-full bg-black text-yellow-400 font-bold py-3.5 rounded-xl hover:bg-gray-900 transition-colors"
            >
              Back to Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusStyle = getStatusDisplay(order.status);

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24">
      <Navbar />

      <div className="max-w-4xl mx-auto px-6 py-10">
        
        {/* Navigation & Header */}
        <button 
          onClick={() => navigate("/profile")}
          className="flex items-center gap-2 text-gray-500 hover:text-black font-medium transition-colors mb-8 group"
        >
          <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-200 group-hover:border-gray-300 transition-all">
            <RiArrowLeftLine className="text-lg" />
          </div>
          Back to Profile
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Order Details
            </h1>
            <p className="text-gray-500 mt-1 font-medium">
              ID: #{order.id.slice(0, 8)}
            </p>
          </div>
          
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold uppercase tracking-wide shadow-sm w-max ${statusStyle.color}`}>
            {statusStyle.icon}
            {order.status}
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-gray-100 flex items-start gap-4">
            <div className="p-3 bg-gray-50 rounded-xl text-gray-400">
              <RiCalendarEventLine className="text-2xl" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Order Date</p>
              <p className="font-bold text-gray-900 text-lg">
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric", month: "long", day: "numeric"
                })}
              </p>
              <p className="text-gray-500 text-sm mt-0.5">
                {new Date(order.createdAt).toLocaleTimeString("en-US", {
                  hour: "2-digit", minute: "2-digit"
                })}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-gray-100 flex items-start gap-4">
            <div className="p-3 bg-yellow-400/10 rounded-xl text-yellow-500">
              <RiBankCardLine className="text-2xl" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Total Amount</p>
              <p className="font-black text-black text-2xl tracking-tight">
                ₹{order.totalPrice}
              </p>
              <p className="text-gray-500 text-sm mt-0.5">Paid securely</p>
            </div>
          </div>
        </div>

        {/* Items List */}
        <div className="bg-white rounded-[1.5rem] shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-50 flex items-center gap-3 bg-gray-50/50">
            <RiShoppingBag3Line className="text-xl text-gray-400" />
            <h2 className="text-lg font-extrabold text-gray-900">Order Items</h2>
          </div>
          
          <div className="p-2 sm:p-4">
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors gap-4"
              >
                <div>
                  <p className="font-bold text-gray-900 text-[15px] mb-1">
                    {item.productName}
                  </p>
                  <p className="text-sm text-gray-500 font-medium">
                    Qty: {item.quantity}
                  </p>
                </div>

                <div className="font-black text-lg text-black bg-gray-100/50 px-4 py-2 rounded-lg text-center w-max">
                  ₹{item.price}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        {order.status === "Pending" && (
          <div className="flex justify-end">
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 bg-white text-red-600 border border-red-200 px-6 py-3.5 rounded-xl font-bold hover:bg-red-50 hover:border-red-300 active:scale-95 transition-all shadow-sm"
            >
              <RiCloseCircleLine className="text-xl" />
              Cancel Order
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default OrderDetails;