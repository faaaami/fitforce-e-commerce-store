import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Services/api";
import ProductCard from "../Components/ProductCard";
import Navbar from "../Components/Navbar";
import { RiHeart3Line, RiHeartAddLine } from "react-icons/ri";

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const res = await api.get("/wishlist");
        console.log("Wishlist Response:", res.data);
        setWishlist(res.data.data || []);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    loadWishlist();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)]">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-yellow-400 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 font-medium">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] px-6">
          <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-gray-100 text-center max-w-lg w-full">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <RiHeartAddLine className="text-5xl text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-8">Save your favorite supplements here to buy them later.</p>
            <button
              onClick={() => navigate("/products")}
              className="w-full bg-black text-yellow-400 font-bold py-4 rounded-xl hover:bg-gray-900 active:scale-95 transition-all shadow-md"
            >
              Explore Products
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-50 text-red-500 rounded-xl shadow-sm border border-red-100">
              <RiHeart3Line className="text-2xl" />
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Your Wishlist
            </h1>
          </div>
          
          <span className="bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-full text-sm font-bold shadow-sm w-max">
            {wishlist.length} {wishlist.length === 1 ? 'Saved Item' : 'Saved Items'}
          </span>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>

      </div>
    </div>
  );
};

export default Wishlist;