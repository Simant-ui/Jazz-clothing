import Link from "next/link";
import { Sparkles, Heart, ShieldCheck, Truck, RotateCcw, Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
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
            <div className="flex items-center gap-2 text-xs text-pink-400 font-medium pt-2">
              <Heart className="w-4 h-4 text-pink-500 fill-pink-500" />
              <span>Crafted with love for modern women</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-serif font-semibold text-sm mb-4 tracking-wide uppercase">
              Shop Categories
            </h3>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/category/dresses" className="hover:text-pink-400 transition">Dresses & Gowns</Link>
              </li>
              <li>
                <Link href="/category/coord-sets" className="hover:text-pink-400 transition">Co-ord Sets</Link>
              </li>
              <li>
                <Link href="/category/tops-shirts" className="hover:text-pink-400 transition">Tops & Blouses</Link>
              </li>
              <li>
                <Link href="/category/bottoms-pants" className="hover:text-pink-400 transition">Pants & Trousers</Link>
              </li>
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
                <Link href="/checkout" className="hover:text-pink-400 transition">Checkout & Delivery</Link>
              </li>
              <li>
                <a href="#delivery-info" className="hover:text-pink-400 transition">Shipping Policy</a>
              </li>
              <li>
                <a href="#terms" className="hover:text-pink-400 transition">Terms & Returns</a>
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
                <span>support@daisyhub.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} Daisy Hub. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="text-pink-400/80">Fonepay Accepted</span>
            <span>Cash on Delivery</span>
            <span>Nepal Nationwide Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
