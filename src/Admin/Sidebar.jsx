import React from "react";
import { NavLink } from "react-router-dom";
import { ADMIN_NAV } from "./adminNav";


const Sidebar = ({ onNavigate }) => (
  <div className="flex h-full w-64 flex-col bg-ink text-white">
    <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
      <span className="flex h-8 w-8 items-center justify-center rounded bg-brand font-display text-xl font-extrabold text-ink">F</span>
      <span className="font-display text-xl font-extrabold uppercase tracking-tight">
        Fit<span className="text-brand">Force</span>
      </span>
      <span className="ml-1 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-300">Admin</span>
    </div>
    <nav className="flex-1 space-y-1 p-3" aria-label="Admin">
      {ADMIN_NAV.map(({ name, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive ? "bg-brand text-ink" : "text-neutral-300 hover:bg-white/10 hover:text-white"
            }`
          }
        >
          <Icon className="h-4 w-4" /> {name}
        </NavLink>
      ))}
    </nav>
    <p className="border-t border-white/10 px-5 py-4 text-xs text-neutral-500">FitForce store admin</p>
  </div>
);

export default Sidebar;
