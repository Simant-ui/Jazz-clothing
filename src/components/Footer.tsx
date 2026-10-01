import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/site";
import { prisma } from "@/lib/prisma";
import { Sparkles, ShieldCheck, Truck, RotateCcw, Phone, Mail, MapPin, Banknote } from "lucide-react";

export async function Footer() {
  const categories = await prisma.productCategory
    .findMany({
      where: { showOnHomepage: true },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, slug: true },
    })
    .catch(() => []);

  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-pink-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Value Proposition Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-stone-800">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-stone-800/40 border border-stone-700/50">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-medium text-sm">Swift Nepal Delivery</h4>
              <p className="text-xs text-stone-400 mt-0.5">Inside valley (Rs. 100) & Outside valley (Rs. 200)</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-stone-800/40 border border-stone-700/50">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-medium text-sm">Fonepay QR & COD</h4>
              <p className="text-xs text-stone-400 mt-0.5">Instant dynamic QR payment or Cash on Delivery</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-stone-800/40 border border-stone-700/50">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-medium text-sm">Seamless Tracking</h4>
              <p className="text-xs text-stone-400 mt-0.5">Instant real-time order tracking with 6-char ID</p>
            </div>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 py-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-pink-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xl font-serif font-bold text-white tracking-tight">Daisy Hub</span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Curating elevated aesthetics, graceful silhouettes, and modern ladies wear designed for effortless everyday luxury.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-serif font-semibold text-sm mb-4 tracking-wide uppercase">
              Shop Categories
            </h3>
            <ul className="space-y-2 text-sm text-stone-400">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.slug}`} className="hover:text-pink-400 transition">{cat.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-white font-serif font-semibold text-sm mb-4 tracking-wide uppercase">
              Customer Support
            </h3>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/track" className="hover:text-pink-400 transition">Track Your Order</Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-pink-400 transition">About Us</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-pink-400 transition">Contact Us</Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-pink-400 transition">Terms & Conditions</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-white font-serif font-semibold text-sm mb-4 tracking-wide uppercase">
              Get in Touch
            </h3>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-pink-500 shrink-0" />
                <span>Kathmandu, Nepal</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-pink-500 shrink-0" />
                <span>+977 980-0000000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-pink-500 shrink-0" />
                <span>{SUPPORT_EMAIL}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <div className="flex flex-col items-center sm:items-start gap-3">
            <span className="text-stone-400 font-medium">Payments Accepted:</span>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
            <span className="flex items-center gap-2 bg-white rounded-lg px-3 py-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/fonepaylogo.png" alt="Fonepay" className="h-5 w-auto" />
            </span>
            <span className="flex items-center gap-1.5 bg-stone-800 border border-stone-700 rounded-lg px-3 py-1.5 text-stone-200 font-medium">
              <Banknote className="w-4 h-4 text-pink-400" />
              Cash on Delivery
            </span>
            </div>
          </div>
          <p>© {new Date().getFullYear()} Daisy Hub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
