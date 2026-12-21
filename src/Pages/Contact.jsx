import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";

import api from "../Services/api";
import { apiError } from "../utils/format";
import { Breadcrumbs, Spinner } from "../Components/ui";

const EMPTY = { name: "", email: "", subject: "", message: "" };

const FAQ = [
  ["How do I track my order?", "Sign in and open My account → Orders. Each order shows its current status."],
  ["Can I cancel an order?", "Yes. Orders that are still pending can be cancelled from the order page in your account."],
  ["Which payment methods do you accept?", "UPI, debit and credit cards, net banking and wallets through Razorpay, plus cash on delivery."],
  ["Do you charge for delivery?", "No. Delivery is free on every order."],
];

const Contact = () => {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api.post("/contact", form);
      if (res.data.success) {
        toast.success("Message sent. We'll get back to you soon.");
        setForm(EMPTY);
      } else {
        toast.error(res.data.message || "Failed to send message");
      }
    } catch (err) {
      toast.error(apiError(err, "Failed to send message"));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container-x py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Help & contact" }]} />
      <h1 className="heading-display mt-4 text-4xl sm:text-5xl">Help & contact</h1>
      <p className="mt-2 max-w-xl text-neutral-600">
        Questions about an order, a product or what to buy? Send us a message and our team will reply by email.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <form onSubmit={submit} className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
          <div>
            <label htmlFor="name" className="field-label">Your name</label>
            <input id="name" name="name" required value={form.name} onChange={change} autoComplete="name" className="field" />
          </div>
          <div>
            <label htmlFor="email" className="field-label">Email address</label>
            <input id="email" name="email" type="email" required value={form.email} onChange={change} autoComplete="email" className="field" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="subject" className="field-label">Subject</label>
            <input id="subject" name="subject" required value={form.subject} onChange={change} placeholder="e.g. Order #1A2B3C4D" className="field" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="message" className="field-label">Message</label>
            <textarea id="message" name="message" required rows={6} value={form.message} onChange={change} className="field" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={sending} className="btn btn-dark btn-lg">
              {sending && <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />} Send message
            </button>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="card space-y-4 p-6">
            <h2 className="font-semibold">Reach us directly</h2>
            <a href="tel:+919539159429" className="flex items-center gap-3 text-sm hover:underline">
              <FiPhone className="h-4 w-4 text-neutral-500" /> +91 95391 59429
            </a>
            <a href="mailto:fitforcecompany@gmail.com" className="flex items-center gap-3 break-all text-sm hover:underline">
              <FiMail className="h-4 w-4 shrink-0 text-neutral-500" /> fitforcecompany@gmail.com
            </a>
            <p className="flex items-center gap-3 text-sm">
              <FiMapPin className="h-4 w-4 text-neutral-500" /> Calicut, Kerala, India
            </p>
          </div>
          <div className="rounded-lg bg-ink p-6 text-white">
            <p className="font-semibold">Asking about an order?</p>
            <p className="mt-1 text-sm text-neutral-400">Check its status first in your account.</p>
            <Link to="/profile#orders" className="btn btn-primary btn-sm mt-4">My orders</Link>
          </div>
        </aside>
      </div>

      <section className="mt-14 max-w-3xl">
        <h2 className="heading-display text-3xl">Frequently asked questions</h2>
        <div className="mt-5 divide-y divide-neutral-200 border-y border-neutral-200">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {q}
                <span className="text-xl leading-none text-neutral-400 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Contact;
