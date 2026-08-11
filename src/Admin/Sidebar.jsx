import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { HiMenuAlt3 } from "react-icons/hi";
import { FaTimes } from "react-icons/fa";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", path: "/admin/dashboard" },
    { name: "Products", path: "/admin/products" },
    { name: "Categories", path: "/admin/categories" },
    { name: "Orders", path: "/admin/orders" },
    { name: "Users", path: "/admin/users" },
  ];

  const SidebarContent = () => (
    <div className="h-full w-64 bg-black text-white flex flex-col border-r border-yellow-400">
      <div className="px-6 py-6 border-b border-yellow-400">
        <h1 onClick={() => { navigate("/admin"); setOpen(false); }} className="text-2xl font-extrabold text-yellow-400 cursor-pointer">
          FITFORCE
        </h1>
        <p className="text-xs text-gray-400 mt-1">Admin Panel</p>
      </div>
      <div className="flex flex-col gap-2 p-4 flex-grow">
        {menuItems.map((item) => (
          <button key={item.path} onClick={() => { navigate(item.path); setOpen(false); }} className={`text-left px-4 py-3 rounded-lg transition font-semibold ${location.pathname === item.path ? "bg-yellow-400 text-black" : "hover:bg-yellow-400 hover:text-black"}`}>
            {item.name}
          </button>
        ))}
        <button onClick={() => { navigate("/admin/deleted-products"); setOpen(false); }} className="text-left px-4 py-3 rounded-lg hover:bg-yellow-400 hover:text-black transition font-semibold">
          Deleted Products
        </button>
      </div>
      <div className="p-4 border-t border-yellow-400 text-xs text-gray-400">
        Admin Control Panel
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button onClick={() => setOpen(true)} className="md:hidden fixed top-4 left-4 z-[60] bg-black text-yellow-400 p-2 rounded-lg shadow-lg">
        <HiMenuAlt3 className="text-xl" />
      </button>

      {/* Desktop sidebar */}
      <div className="hidden md:block h-screen w-64 flex-shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile overlay */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative z-10 h-full w-64">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-[-40px] text-white text-xl">
              <FaTimes />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;