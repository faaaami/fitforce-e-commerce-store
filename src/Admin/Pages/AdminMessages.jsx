import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { FiMail } from "react-icons/fi";

import api from "../../Services/api";
import { apiError, formatDate } from "../../utils/format";
import { AdminHeader, Panel, SearchInput } from "../AdminUI";

/** Contact-form messages from GET /admin/contact-messages. */
const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .get("/admin/contact-messages")
      .then((res) => {
        const list = [...(res.data.data || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setMessages(list);
        setSelected(list[0]?.id || null);
      })
      .catch((err) => toast.error(apiError(err, "Couldn't load messages")))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q));
  }, [messages, search]);
  const current = messages.find((m) => m.id === selected);

  return (
    <>
      <AdminHeader title="Messages" subtitle="Questions sent through the store's contact form" />
      <Panel className="grid min-h-[480px] overflow-hidden md:grid-cols-[340px_1fr]">
        <div className="border-b border-neutral-200 md:border-b-0 md:border-r">
          <div className="border-b border-neutral-200 p-3">
            <SearchInput value={search} onChange={setSearch} placeholder="Search messages" />
          </div>
          <ul className="max-h-[560px] divide-y divide-neutral-100 overflow-y-auto">
            {loading && <li className="p-6 text-center text-sm text-neutral-500">Loading…</li>}
            {!loading && visible.length === 0 && <li className="p-6 text-center text-sm text-neutral-500">No messages.</li>}
            {visible.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => setSelected(m.id)}
                  className={`block w-full px-4 py-3 text-left ${selected === m.id ? "bg-brand-50" : "hover:bg-neutral-50"}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{m.name}</span>
                    <span className="shrink-0 text-xs text-neutral-500">{formatDate(m.createdAt)}</span>
                  </span>
                  <span className="block truncate text-sm">{m.subject}</span>
                  <span className="block truncate text-xs text-neutral-500">{m.message}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6">
          {current ? (
            <>
              <h2 className="text-lg font-semibold">{current.subject}</h2>
              <p className="mt-1 text-sm text-neutral-600">
                {current.name} · <a href={`mailto:${current.email}`} className="link">{current.email}</a>
              </p>
              <p className="text-xs text-neutral-500">{formatDate(current.createdAt, true)}</p>
              <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed">{current.message}</p>
              <a href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.subject}`)}`} className="btn btn-dark mt-8">
                <FiMail className="h-4 w-4" /> Reply by email
              </a>
            </>
          ) : (
            <p className="flex h-full items-center justify-center text-sm text-neutral-500">Select a message to read it.</p>
          )}
        </div>
      </Panel>
    </>
  );
};

export default AdminMessages;
