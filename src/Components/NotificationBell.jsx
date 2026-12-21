import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiBell, FiCheck } from "react-icons/fi";

import api from "../Services/api";
import { REALTIME_EVENT } from "../Services/realtime";

// Shoppers use /notifications, admins /admin/notifications (admin calls use the admin session).
const endpointFor = (scope) => (scope === "admin" ? "/admin/notifications" : "/notifications");

const timeAgo = (iso) => {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

// Bell with an unread badge and a dropdown of recent notifications.
// Stays in sync with the server on load and whenever a realtime event arrives.
const NotificationBell = ({ scope = "customer", tone = "light" }) => {
  const navigate = useNavigate();
  const endpoint = endpointFor(scope);
  const [open, setOpen] = useState(false);
  const [inbox, setInbox] = useState({ items: [], unreadCount: 0 });
  const [version, setVersion] = useState(0);
  const rootRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get(endpoint)
      .then((res) => {
        if (!cancelled && res.data?.data) setInbox(res.data.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [endpoint, version]);

  useEffect(() => {
    const onRealtime = () => setVersion((v) => v + 1);
    window.addEventListener(REALTIME_EVENT, onRealtime);
    return () => window.removeEventListener(REALTIME_EVENT, onRealtime);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const { items, unreadCount } = inbox;

  const toggle = () => {
    setOpen((o) => !o);
    // Pick up anything that arrived while the panel was closed.
    setVersion((v) => v + 1);
  };

  const openItem = async (n) => {
    if (!n.isRead) {
      setInbox((prev) => ({
        unreadCount: Math.max(0, prev.unreadCount - 1),
        items: prev.items.map((i) => (i.id === n.id ? { ...i, isRead: true } : i)),
      }));
      api.put(`${endpoint}/${n.id}/read`).catch(() => {});
    }
    if (n.link) {
      setOpen(false);
      navigate(n.link);
    }
  };

  const markAll = async () => {
    setInbox((prev) => ({ unreadCount: 0, items: prev.items.map((i) => ({ ...i, isRead: true })) }));
    api.put(`${endpoint}/read-all`).catch(() => {});
  };

  const isDark = tone === "dark";

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={toggle}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
        className={`relative flex h-9 w-9 items-center justify-center rounded-full ${
          isDark ? "text-white hover:text-brand" : "text-neutral-700 hover:bg-neutral-100"
        }`}
      >
        <FiBell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-neutral-200 bg-white text-ink shadow-xl">
          <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
            <p className="font-semibold">Notifications</p>
            {unreadCount > 0 && (
              <button type="button" onClick={markAll} className="flex items-center gap-1 text-xs font-semibold text-neutral-600 hover:text-ink">
                <FiCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <FiBell className="mx-auto h-8 w-8 text-neutral-300" />
              <p className="mt-3 text-sm font-medium">You're all caught up</p>
              <p className="mt-1 text-xs text-neutral-500">Order updates and store news will show up here.</p>
            </div>
          ) : (
            <ul className="max-h-96 divide-y divide-neutral-100 overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => openItem(n)}
                    className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-surface ${n.isRead ? "" : "bg-brand-50/70"}`}
                  >
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.isRead ? "bg-transparent" : "bg-brand-600"}`} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm ${n.isRead ? "font-medium text-neutral-800" : "font-semibold text-ink"}`}>{n.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-sm text-neutral-600">{n.message}</span>
                      <span className="mt-1 block text-xs text-neutral-400">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
