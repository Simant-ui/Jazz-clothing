"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Search, Sparkles, MapPin, Truck } from "lucide-react";
import { useState, useEffect } from "react";

export function Navbar() {
  const { totalCount, setIsCartOpen } = useCart();
  const [navbarCategories, setNavbarCategories] = useState<
    Array<{ id: string; name: string; slug: string }>
  >([]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    fetch("/api/categories?navbar=true")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNavbarCategories(data);
        }
      })
      .catch((err) => console.error("Error fetching navbar categories", err));

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 text-white text-xs py-2 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2 shadow-sm">
        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
        <span>Kathmandu Valley & All Nepal Delivery • Seamless Fonepay QR & COD</span>
        <span className="hidden sm:inline opacity-75">|</span>
        <Link
          href="/track"
          className="hidden sm:inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-90 transition font-semibold"
        >
          <Truck className="w-3 h-3" /> Track My Order
        </Link>
      </div>

      {/* Main Navigation Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "glass-header shadow-sm py-3" : "bg-white/95 border-b border-pink-100 py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white shadow-md shadow-pink-200 group-hover:scale-105 transition-transform duration-200">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-serif tracking-tight font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                  Daisy Hub
                </span>
                <span className="text-[10px] uppercase tracking-widest text-pink-400 font-semibold -mt-1">
                  Elegance & Couture
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-700">
              <Link
                href="/"
                className="hover:text-pink-600 transition-colors py-1 hover:border-b-2 hover:border-pink-500"
              >
                Home
              </Link>
              {navbarCategories.length > 0 ? (
                navbarCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="hover:text-pink-600 transition-colors py-1 hover:border-b-2 hover:border-pink-500"
                  >
                    {cat.name}
                  </Link>
                ))
              ) : (
                <>
                  <Link
                    href="/category/dresses"
                    className="hover:text-pink-600 transition-colors py-1 hover:border-b-2 hover:border-pink-500"
                  >
                    Dresses
                  </Link>
                  <Link
                    href="/category/coord-sets"
                    className="hover:text-pink-600 transition-colors py-1 hover:border-b-2 hover:border-pink-500"
                  >
                    Co-ord Sets
                  </Link>
                  <Link
                    href="/category/tops-shirts"
                    className="hover:text-pink-600 transition-colors py-1 hover:border-b-2 hover:border-pink-500"
                  >
                    Tops
                  </Link>
                  <Link
                    href="/category/bottoms-pants"
                    className="hover:text-pink-600 transition-colors py-1 hover:border-b-2 hover:border-pink-500"
                  >
                    Bottoms
                  </Link>
                </>
              )}
              <Link
                href="/track"
                className="flex items-center gap-1.5 text-pink-600 hover:text-pink-700 font-semibold px-3 py-1 rounded-full bg-pink-50 border border-pink-200 hover:bg-pink-100 transition"
              >
                <Truck className="w-3.5 h-3.5" />
                Track Order
              </Link>
            </nav>

            {/* Right Action Icons */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/products"
                className="p-2.5 rounded-full text-stone-600 hover:text-pink-600 hover:bg-pink-50 border border-transparent hover:border-pink-200 transition-all duration-200 hover:scale-105 active:scale-95"
                title="Search products"
                aria-label="Search products"
              >
                <Search className="w-5 h-5" />
              </Link>

              <Link
                href="/track"
                className="sm:hidden p-2 text-stone-600 hover:text-pink-600 hover:bg-pink-50 rounded-full transition"
                title="Track Order"
              >
                <Truck className="w-5 h-5" />
              </Link>

              {/* Cart Drawer Trigger Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 rounded-full bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-200 transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
                aria-label="View shopping bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-pink-600 text-white text-[11px] font-bold flex items-center justify-center shadow-md animate-pulse">
                    {totalCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
