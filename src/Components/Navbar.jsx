import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaShoppingCart, FaSearch, FaTimes } from "react-icons/fa";
import { MdPerson } from "react-icons/md";
import { AiOutlineHeart } from "react-icons/ai";
import { HiMenuAlt3 } from "react-icons/hi";
import { useCart } from "../Contexts/CartContext";
import { useAuth } from "../Contexts/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { cart } = useCart();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.length;

  const handleSearch = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const term = searchTerm.trim();
      if (term) {
        navigate(`/products?search=${encodeURIComponent(term)}`);
      } else {
        navigate("/products");
      }
      setMobileOpen(false);
    }
  };

  const navLinks = [
    { label: "HOME", path: "/" },
    { label: "PRODUCTS", path: "/products" },
    { label: "CONTACT", path: "/contact" },
  ];

  return (
    <>
      <nav className="w-full h-16 bg-black border-b border-yellow-400 flex items-center px-4 md:px-10 relative z-50">
        <h1
          onClick={() => { navigate("/"); setMobileOpen(false); }}
          className="text-yellow-400 font-extrabold text-2xl tracking-wide cursor-pointer"
        >
          FITFORCE
        </h1>

        {/* Desktop Links + Search */}
        <ul className="hidden md:flex gap-10 mx-auto text-white font-semibold items-center">
          {navLinks.map((link) => (
            <li key={link.label} className="cursor-pointer hover:text-yellow-400 transition" onClick={() => navigate(link.path)}>
              {link.label}
            </li>
          ))}
          <div className="relative w-72">
            <input type="text" placeholder="Search supplements..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={handleSearch} className="w-full pl-10 pr-4 py-2 rounded-full bg-black border border-gray-700 text-white placeholder-gray-500 focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 outline-none transition" />
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>
        </ul>

        {/* Desktop Icons */}
        <div className="hidden md:flex items-center gap-6 text-white text-xl mr-6">
          <AiOutlineHeart onClick={() => navigate("/wishlist")} className="cursor-pointer hover:text-yellow-400 transition" />
          <div className="relative cursor-pointer hover:text-yellow-400 transition" onClick={() => navigate("/cart")}>
            <FaShoppingCart />
            {cartCount > 0 && <span className="absolute -top-2 -right-3 bg-yellow-400 text-black text-xs px-2 rounded-full font-bold">{cartCount}</span>}
          </div>
          <MdPerson onClick={() => navigate("/profile")} className="cursor-pointer hover:text-yellow-400 transition" />
        </div>

        {!user && (
          <button onClick={() => navigate("/login")} className="hidden md:block border border-yellow-400 text-yellow-400 px-5 py-1.5 rounded-full font-semibold hover:bg-yellow-400 hover:text-black transition">
            LOGIN
          </button>
        )}

        {/* Mobile Cart + Hamburger */}
        <div className="flex md:hidden items-center gap-4 text-white text-xl ml-auto mr-3">
          <div className="relative cursor-pointer hover:text-yellow-400 transition" onClick={() => { navigate("/cart"); setMobileOpen(false); }}>
            <FaShoppingCart />
            {cartCount > 0 && <span className="absolute -top-2 -right-3 bg-yellow-400 text-black text-[10px] px-1.5 rounded-full font-bold">{cartCount}</span>}
          </div>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-white text-2xl">
          {mobileOpen ? <FaTimes /> : <HiMenuAlt3 />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-40 bg-black/95 flex flex-col items-center py-8 gap-6 text-white font-semibold text-lg">
          {navLinks.map((link) => (
            <li key={link.label} className="list-none cursor-pointer hover:text-yellow-400 transition" onClick={() => { navigate(link.path); setMobileOpen(false); }}>
              {link.label}
            </li>
          ))}
          <div className="relative w-64 mt-4">
            <input type="text" placeholder="Search supplements..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={handleSearch} className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-900 border border-gray-700 text-white placeholder-gray-500 focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 outline-none transition" />
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>
          <div className="flex gap-8 text-2xl mt-4">
            <AiOutlineHeart onClick={() => { navigate("/wishlist"); setMobileOpen(false); }} className="cursor-pointer hover:text-yellow-400 transition" />
            <MdPerson onClick={() => { navigate("/profile"); setMobileOpen(false); }} className="cursor-pointer hover:text-yellow-400 transition" />
          </div>
          {!user && (
            <button onClick={() => { navigate("/login"); setMobileOpen(false); }} className="mt-4 border border-yellow-400 text-yellow-400 px-8 py-2 rounded-full font-semibold hover:bg-yellow-400 hover:text-black transition">
              LOGIN
            </button>
          )}
        </div>
      )}
    </>
  );
};

export default Navbar;





