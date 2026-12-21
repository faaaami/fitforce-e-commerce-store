import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FiBell, FiSend, FiUsers } from "react-icons/fi";

import api from "../../Services/api";
import { apiError, formatDate } from "../../utils/format";
import { Spinner } from "../../Components/ui";
import { AdminHeader, EmptyRow, Modal, Panel, StatTile, Table } from "../AdminUI";

const TITLE_MAX = 120;
const MESSAGE_MAX = 1000;

// Quick destinations for the link a customer lands on when they tap the message.
const LINK_PRESETS = [
  { label: "No link", value: "" },
  { label: "Shop all products", value: "/products" },
  { label: "Whey protein", value: "/products?category=Protein%20Powder" },
  { label: "Creatine", value: "/products?category=Creatine" },
  { label: "My orders", value: "/profile#orders" },
  { label: "Contact us", value: "/contact" },
];

const EMPTY = { title: "", message: "", link: "" };

const AdminNotifications = () => {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [overview, setOverview] = useState({ customerCount: 0, items: [] });
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api
      .get("/admin/notifications/broadcasts")
      .then((res) => {
        if (res.data?.data) setOverview(res.data.data);
      })
      .catch((err) => toast.error(apiError(err, "Couldn't load notifications")))
      .finally(() => setLoading(false));
  }, [version]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = "Enter a title";
    if (!form.message.trim()) next.message = "Write the message customers will read";
    if (form.link.trim() && !form.link.trim().startsWith("/")) next.link = "The link must start with /";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const review = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setConfirming(true);
  };

  const send = async () => {
    setSending(true);
    try {
      const res = await api.post("/admin/notifications/broadcasts", {
        title: form.title.trim(),
        message: form.message.trim(),
        link: form.link.trim() || null,
      });
      toast.success(res.data?.message || "Message sent");
      setForm(EMPTY);
      setConfirming(false);
      setVersion((v) => v + 1);
    } catch (err) {
      toast.error(apiError(err, "Couldn't send the message"));
    } finally {
      setSending(false);
    }
  };

  const last = overview.items[0];

  return (
    <>
      <AdminHeader title="Notifications" subtitle="Send one message to every customer's notification bell" />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatTile label="Customers" value={overview.customerCount} icon={FiUsers} accent />
        <StatTile label="Messages sent" value={overview.items.length} icon={FiSend} />
        <StatTile label="Last sent" value={last ? formatDate(last.createdAt) : "Never"} icon={FiBell} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Panel className="p-5 sm:p-6">
          <h2 className="font-semibold">New message to all customers</h2>
          <p className="mt-1 text-sm text-neutral-600">It appears in every customer's notification bell and pops up for anyone who is online.</p>

          <form onSubmit={review} className="mt-5 space-y-4" noValidate>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="bc-title" className="field-label">Title</label>
                <span className="text-xs text-neutral-400">{form.title.length}/{TITLE_MAX}</span>
              </div>
              <input id="bc-title" value={form.title} onChange={set("title")} maxLength={TITLE_MAX} placeholder="e.g. Weekend sale is live" className="field" />
              {errors.title && <p className="field-error">{errors.title}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="bc-message" className="field-label">Message</label>
                <span className="text-xs text-neutral-400">{form.message.length}/{MESSAGE_MAX}</span>
              </div>
              <textarea id="bc-message" rows={4} value={form.message} onChange={set("message")} maxLength={MESSAGE_MAX} placeholder="Tell customers what's new…" className="field" />
              {errors.message && <p className="field-error">{errors.message}</p>}
            </div>

            <div>
              <label htmlFor="bc-link" className="field-label">Where should it take them? <span className="font-normal text-neutral-400">(optional)</span></label>
              <div className="flex flex-wrap gap-1.5">
                {LINK_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, link: p.value }))}
                    className={`h-8 rounded-full px-3 text-xs font-semibold ${
                      form.link === p.value ? "bg-ink text-white" : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <input id="bc-link" value={form.link} onChange={set("link")} placeholder="/products" className="field mt-2 font-mono text-sm" />
              {errors.link && <p className="field-error">{errors.link}</p>}
            </div>

            <div className="rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Preview</p>
              <div className="mt-2 flex gap-3 rounded-lg bg-white p-3 shadow-sm">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-ink">
                  <FiBell className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{form.title.trim() || "Your title"}</p>
                  <p className="mt-0.5 text-sm text-neutral-600">{form.message.trim() || "Your message appears here."}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-neutral-200 pt-4">
              <p className="text-sm text-neutral-600">
                Goes to <strong>{overview.customerCount}</strong> customer{overview.customerCount === 1 ? "" : "s"}
              </p>
              <button type="submit" disabled={sending} className="btn btn-dark">
                <FiSend className="h-4 w-4" /> Review and send
              </button>
            </div>
          </form>
        </Panel>

        <Panel>
          <div className="border-b border-neutral-200 p-4">
            <h2 className="font-semibold">Sent messages</h2>
          </div>
          <Table head={["Sent", "Message", "Link", { label: "Recipients", align: "right" }, "By"]} minWidth={640}>
            {loading ? (
              <EmptyRow colSpan={5}>Loading…</EmptyRow>
            ) : overview.items.length === 0 ? (
              <EmptyRow colSpan={5}>Nothing sent yet. Your first message will show up here.</EmptyRow>
            ) : (
              overview.items.map((a) => (
                <tr key={a.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-neutral-600">{formatDate(a.createdAt, true)}</td>
                  <td className="max-w-xs px-4 py-3">
                    <p className="font-medium">{a.title}</p>
                    <p className="line-clamp-2 text-xs text-neutral-500">{a.message}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-neutral-600">{a.link || "—"}</td>
                  <td className="px-4 py-3 text-right font-semibold">{a.recipientCount}</td>
                  <td className="px-4 py-3 text-neutral-600">{a.sentBy}</td>
                </tr>
              ))
            )}
          </Table>
        </Panel>
      </div>

      {confirming && (
        <Modal title="Send to all customers?" onClose={() => !sending && setConfirming(false)} width="max-w-md">
          <div className="space-y-4">
            <p className="text-sm text-neutral-700">
              This goes to <strong>{overview.customerCount}</strong> customer{overview.customerCount === 1 ? "" : "s"} right away. It can't be unsent.
            </p>
            <div className="rounded-md bg-neutral-50 p-3 text-sm">
              <p className="font-semibold">{form.title.trim()}</p>
              <p className="mt-0.5 text-neutral-600">{form.message.trim()}</p>
              {form.link.trim() && <p className="mt-1 font-mono text-xs text-neutral-500">Opens {form.link.trim()}</p>}
            </div>
            <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
              <button type="button" onClick={() => setConfirming(false)} disabled={sending} className="btn btn-ghost">Cancel</button>
              <button type="button" onClick={send} disabled={sending} className="btn btn-dark">
                {sending ? <Spinner className="h-4 w-4 border-neutral-500 border-t-white" /> : <FiSend className="h-4 w-4" />} Send now
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default AdminNotifications;
