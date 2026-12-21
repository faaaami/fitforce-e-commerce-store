import React, { useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../Contexts/AuthContext";
import Navbar from "../Components/Navbar";
import api from "../Services/api";
import { toast } from "react-toastify";
import { 
  RiUserSmileLine, 
  RiShoppingBag3Line, 
  RiMapPinLine, 
  RiLogoutCircleRLine,
  RiFileList3Line,
  RiArrowRightSLine,
  RiTimeLine,
  RiUser3Line,
  RiMailLine
} from "react-icons/ri";

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwError, setPwError] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    loadProfile();
    loadOrders();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await api.get("/profile");
      setProfile(res.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await api.get("/order");
      setOrders(res.data.data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // Login stores the first name as "Name"; the profile API has firstName/lastName.
  const firstName = profile?.firstName || user?.Name || user?.firstName || "";
  const lastName = profile?.lastName || user?.lastName || "";
  const email = profile?.email || user?.Email || user?.email || "";

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError("");

    if (pwForm.newPassword.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError("Passwords do not match.");
      return;
    }

    setPwSaving(true);
    try {
      await api.put("/profile/change-password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });

      toast.success("Password changed successfully.");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      const data = err.response?.data;
      setPwError(
        data?.Message || data?.message || "Could not change your password."
      );
    } finally {
      setPwSaving(false);
    }
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-20">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-8">
        
        {/* LEFT: Premium Sidebar */}
        <div className="w-full lg:w-80 flex-shrink-0">
          <div className="bg-black rounded-[1.5rem] p-8 shadow-xl sticky top-24">
            
            <div className="flex items-center gap-4 mb-8 pb-8 border-b border-gray-800">
              <div className="w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center text-black text-2xl font-bold shadow-[0_0_15px_rgba(250,204,21,0.3)]">
                {(firstName || "U").charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-gray-400 text-sm font-medium">Welcome back,</p>
                <p className="text-white font-bold text-lg tracking-wide truncate w-40">{firstName} {lastName}</p>
              </div>
            </div>

            <div className="space-y-2">
              <button className="w-full flex items-center justify-between bg-white/10 text-yellow-400 px-5 py-3.5 rounded-xl transition-colors font-semibold text-[15px]">
                <div className="flex items-center gap-3">
                  <RiUserSmileLine className="text-xl" />
                  My Account
                </div>
              </button>

              <button 
                onClick={() => navigate("/products")}
                className="w-full flex items-center justify-between text-gray-400 hover:bg-white/5 hover:text-white px-5 py-3.5 rounded-xl transition-all font-medium text-[15px] group"
              >
                <div className="flex items-center gap-3">
                  <RiShoppingBag3Line className="text-xl group-hover:scale-110 transition-transform" />
                  Shop
                </div>
              </button>

              <button 
                onClick={() => navigate("/addresses")}
                className="w-full flex items-center justify-between text-gray-400 hover:bg-white/5 hover:text-white px-5 py-3.5 rounded-xl transition-all font-medium text-[15px] group"
              >
                <div className="flex items-center gap-3">
                  <RiMapPinLine className="text-xl group-hover:scale-110 transition-transform" />
                  Addresses
                </div>
              </button>

              <button 
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="w-full flex items-center justify-between text-red-500 hover:bg-red-500/10 px-5 py-3.5 rounded-xl transition-all font-medium text-[15px] mt-4 group"
              >
                <div className="flex items-center gap-3">
                  <RiLogoutCircleRLine className="text-xl group-hover:scale-110 transition-transform" />
                  Logout
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Main Content Area */}
        <div className="flex-1">
          
          {/* PROFILE CARD */}
          <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Personal Information</h2>
          <div className="bg-white border border-gray-100 rounded-[1.5rem] shadow-sm p-8 mb-12 flex flex-col sm:flex-row gap-8">
            <div className="flex-1 flex items-start gap-4">
              <div className="p-3 bg-gray-50 rounded-xl text-gray-400">
                <RiUser3Line className="text-2xl" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-400 mb-1">Full Name</p>
                <p className="font-bold text-gray-900 text-lg">{firstName} {lastName}</p>
              </div>
            </div>
            
            <div className="hidden sm:block w-px bg-gray-100"></div>

            <div className="flex-1 flex items-start gap-4">
              <div className="p-3 bg-gray-50 rounded-xl text-gray-400">
                <RiMailLine className="text-2xl" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-400 mb-1">Email Address</p>
                <p className="font-bold text-gray-900 text-lg">{email}</p>
              </div>
            </div>
          </div>

          {/* CHANGE PASSWORD */}
          <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Change Password</h2>
          <form
            onSubmit={handlePasswordChange}
            className="bg-white border border-gray-100 rounded-[1.5rem] shadow-sm p-8 mb-12 space-y-4 max-w-md"
          >
            <input
              type="password"
              placeholder="Current password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              required
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-yellow-400"
            />
            <input
              type="password"
              placeholder="New password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              required
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-yellow-400"
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              required
              className="w-full rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-yellow-400"
            />

            {pwError && <p className="text-sm text-red-600">{pwError}</p>}

            <button
              type="submit"
              disabled={pwSaving}
              className="bg-black text-yellow-400 font-bold px-6 py-2.5 rounded-xl hover:bg-gray-900 active:scale-95 transition-all disabled:opacity-60"
            >
              {pwSaving ? "Saving..." : "Update Password"}
            </button>
          </form>

          {/* ORDERS SECTION */}
          <div className="flex items-center gap-3 mb-6">
            <RiFileList3Line className="text-2xl text-yellow-500" />
            <h2 className="text-2xl font-extrabold text-gray-900">Order History</h2>
          </div>

          {loading ? (
            <div className="bg-white border border-gray-100 rounded-[1.5rem] shadow-sm p-12 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-gray-100 border-t-yellow-400 rounded-full animate-spin mb-4"></div>
              <p className="text-gray-500 font-medium">Loading your orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-[1.5rem] shadow-sm p-12 text-center">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <RiShoppingBag3Line className="text-4xl text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-500 mb-6 max-w-sm mx-auto">Looks like you haven't made your first purchase yet. Start exploring our supplements!</p>
              <button 
                onClick={() => navigate("/products")}
                className="bg-black text-yellow-400 px-8 py-3 rounded-xl font-bold hover:bg-gray-900 active:scale-95 transition-all"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => navigate(`/orderdetails/${order.id}`)}
                  className="group bg-white border border-gray-100 rounded-[1.25rem] p-6 shadow-sm hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.08)] hover:border-yellow-400 transition-all duration-300 cursor-pointer flex flex-col"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Order ID</p>
                      <p className="font-extrabold text-gray-900 text-[15px]">#{order.id.slice(0, 8)}</p>
                    </div>
                    <span className="inline-flex items-center justify-center bg-black text-yellow-400 px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider shadow-sm">
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-gray-500 text-sm font-medium mb-6">
                    <RiTimeLine className="text-gray-400" />
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </div>

                  <div className="mt-auto pt-5 border-t border-gray-50 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Total Amount</p>
                      <p className="font-black text-lg text-black">₹{order.totalPrice}</p>
                    </div>
                    
                    <div className="w-10 h-10 bg-gray-50 group-hover:bg-yellow-400 rounded-full flex items-center justify-center transition-colors duration-300">
                      <RiArrowRightSLine className="text-xl text-gray-400 group-hover:text-black transition-colors" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;