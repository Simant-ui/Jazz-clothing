"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send, CheckCircle } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/site";
import { Breadcrumb } from "@/components/Breadcrumb";

const emptyForm = { name: "", email: "", phone: "", subject: "", message: "" };
const inputClass =
  "w-full px-4 py-3 rounded-xl border border-pink-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100 focus:border-pink-400";

export default function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const update = (key: keyof typeof emptyForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");
      setSent(true);
      setForm(emptyForm);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <Breadcrumb items={[{ label: "Contact Us" }]} />

      <div className="space-y-2 text-center">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">Contact Us</h1>
        <p className="text-sm text-stone-500">Questions about an order or a product? Send us a message.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="md:col-span-2 bg-white rounded-3xl border border-pink-100 p-6 space-y-5 h-fit">
          <h2 className="font-serif font-bold text-stone-900">Get in Touch</h2>
          <ul className="space-y-4 text-sm text-stone-600">
            <li className="flex items-center gap-3"><MapPin className="w-4 h-4 text-pink-500 shrink-0" />Kathmandu, Nepal</li>
            <li className="flex items-center gap-3"><Phone className="w-4 h-4 text-pink-500 shrink-0" />+977 980-0000000</li>
            <li className="flex items-center gap-3"><Mail className="w-4 h-4 text-pink-500 shrink-0" />{SUPPORT_EMAIL}</li>
          </ul>
        </div>

        <div className="md:col-span-3 bg-white rounded-3xl border border-pink-100 p-6 sm:p-8">
          {sent ? (
            <div className="text-center space-y-3 py-10">
              <div className="w-14 h-14 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto">
                <CheckCircle className="w-7 h-7" />
              </div>
              <h2 className="font-serif font-bold text-stone-900 text-lg">Thank you for contacting us!</h2>
              <p className="text-sm text-stone-500">We have received your message and will get back to you shortly.</p>
              <button
                onClick={() => setSent(false)}
                className="text-xs font-semibold text-pink-600 hover:underline cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">Your Name *</label>
                  <input required value={form.name} onChange={update("name")} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">Email *</label>
                  <input required type="email" value={form.email} onChange={update("email")} className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">Phone</label>
                  <input value={form.phone} onChange={update("phone")} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">Subject *</label>
                  <input required value={form.subject} onChange={update("subject")} className={inputClass} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">Message *</label>
                <textarea required rows={5} value={form.message} onChange={update("message")} className={inputClass} />
              </div>
              {error && <p className="text-xs text-red-500">{error}</p>}
              <button
                type="submit"
                disabled={sending}
                className="px-6 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-sm flex items-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
