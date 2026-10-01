"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, Search, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/site";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function TrackOrderPage() {
  const [orderIdInput, setOrderIdInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = orderIdInput.trim().toUpperCase();
    if (!cleanId) {
      setError("Please enter your 6-character Order ID");
      return;
    }

    setLoading(true);
    setError("");
    router.push(`/track/${cleanId}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <Breadcrumb items={[{ label: "Track Order" }]} />

      <div className="text-center space-y-3 mb-10">
        <div className="w-14 h-14 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center mx-auto shadow-sm">
          <Truck className="w-7 h-7" />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-pink-600">
          Daisy Hub Live Tracker
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
          Track Your Order
        </h1>
        <p className="text-sm text-stone-500 max-w-md mx-auto">
          Enter your unique 6-character order code from your SMS or order confirmation receipt to view real-time status.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="max-w-lg mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-pink-100 shadow-xl shadow-pink-100/50 space-y-4">
        <form onSubmit={handleTrack} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-2">
              Enter 6-Character Order ID
            </label>
            <div className="relative">
              <input
                type="text"
                value={orderIdInput}
                onChange={(e) => {
                  setOrderIdInput(e.target.value.toUpperCase());
                  setError("");
                }}
                maxLength={10}
                placeholder="e.g. DH892X"
                className="w-full px-5 py-4 pl-12 rounded-2xl border-2 border-pink-200 text-base font-mono font-bold tracking-wider text-stone-900 placeholder:text-stone-300 focus:outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-100 uppercase transition"
              />
              <Search className="w-5 h-5 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
            </div>
            {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-pink-200 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 cursor-pointer"
          >
            <span>{loading ? "Searching Order..." : "Track Order Now"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center">
          <p className="text-xs text-stone-400">
            Can't find your order code? Check your SMS confirmation or contact {SUPPORT_EMAIL}
          </p>
        </div>
      </div>

      {/* Helpful Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-center">
        <div className="p-6 rounded-2xl bg-white border border-pink-100 shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-5 h-5" />
          </div>
          <h4 className="font-serif font-bold text-stone-900 text-sm">Real-time Updates</h4>
          <p className="text-xs text-stone-500">Live progress from packing to delivery dispatch</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-pink-100 shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center mx-auto">
            <Truck className="w-5 h-5" />
          </div>
          <h4 className="font-serif font-bold text-stone-900 text-sm">Valley & All Nepal</h4>
          <p className="text-xs text-stone-500">Speedy local dispatch in 24-48 hours</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-pink-100 shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="font-serif font-bold text-stone-900 text-sm">Customer Helpline</h4>
          <p className="text-xs text-stone-500">Assistance available on call and WhatsApp</p>
        </div>
      </div>
    </div>
  );
}
