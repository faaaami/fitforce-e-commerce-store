import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { FiExternalLink, FiLogOut, FiMenu } from "react-icons/fi";
import Sidebar from "./Sidebar";
import NotificationBell from "../Components/NotificationBell";
import { ADMIN_NAV } from "./adminNav";
import { adminLogout, getAdminUser } from "./Context/AdminAuth";

const AdminLayout = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const admin = getAdminUser();
  const current = ADMIN_NAV.find((n) => pathname.startsWith(n.path));

  useEffect(() => {
    document.title = `${current?.name || "Admin"} | FitForce Admin`;
  }, [current]);

  const logout = () => {
    adminLogout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-neutral-100">
      <aside className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <Sidebar />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative h-full w-64">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-neutral-200 bg-white px-4 sm:px-6">
          <button type="button" onClick={() => setOpen(true)} className="rounded p-1.5 hover:bg-neutral-100 lg:hidden" aria-label="Open menu">
            <FiMenu className="h-5 w-5" />
          </button>
          <p className="text-sm font-semibold text-neutral-800">{current?.name}</p>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <Link to="/" target="_blank" className="hidden items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-ink sm:flex">
              View store <FiExternalLink className="h-3.5 w-3.5" />
            </Link>
            <NotificationBell scope="admin" />
            <span className="hidden h-6 w-px bg-neutral-200 sm:block" />
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium">{admin?.name || "Admin"}</p>
              <p className="text-xs text-neutral-500">{admin?.role}</p>
            </div>
            <button type="button" onClick={logout} className="btn btn-ghost btn-sm" aria-label="Sign out">
              <FiLogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
