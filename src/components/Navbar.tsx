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
      <div className="bg-[#C87980] text-white text-xs py-2.5 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#F6E3DF]" />
        <span>Kathmandu Valley & All Nepal Delivery • Seamless Fonepay QR & COD</span>
        <span className="hidden sm:inline opacity-60">|</span>
        <Link
          href="/track"
          className="hidden sm:inline-flex items-center gap-1 underline underline-offset-2 hover:text-[#F6E3DF] transition font-semibold"
        >
          <Truck className="w-3 h-3" /> Track My Order
        </Link>
      </div>

      {/* Main Navigation Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "glass-header shadow-xs py-3" : "bg-[#FFF8F0] border-b border-[#E8D5C4] py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center group py-0.5">
              <span className="text-3xl sm:text-[34px] font-script font-normal leading-none text-[#633D30] group-hover:text-[#B85C6A] transition-colors">
                Jazz Clothing
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#633D30]">
              <Link
                href="/"
                className="hover:text-[#B85C6A] transition-colors py-1 border-b-2 border-transparent hover:border-[#B85C6A]"
              >
                Home
              </Link>
              {navbarCategories.length > 0 ? (
                navbarCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="hover:text-[#B85C6A] transition-colors py-1 border-b-2 border-transparent hover:border-[#B85C6A]"
                  >
                    {cat.name}
                  </Link>
                ))
              ) : (
                <>
                  <Link
                    href="/category/dresses"
                    className="hover:text-[#B85C6A] transition-colors py-1 border-b-2 border-transparent hover:border-[#B85C6A]"
                  >
                    Dresses
                  </Link>
                  <Link
                    href="/category/coord-sets"
                    className="hover:text-[#B85C6A] transition-colors py-1 border-b-2 border-transparent hover:border-[#B85C6A]"
                  >
                    Co-ord Sets
                  </Link>
                  <Link
                    href="/category/tops-shirts"
                    className="hover:text-[#B85C6A] transition-colors py-1 border-b-2 border-transparent hover:border-[#B85C6A]"
                  >
                    Tops
                  </Link>
                  <Link
                    href="/category/bottoms-pants"
                    className="hover:text-[#B85C6A] transition-colors py-1 border-b-2 border-transparent hover:border-[#B85C6A]"
                  >
                    Bottoms
                  </Link>
                </>
              )}
              <Link
                href="/track"
                className="flex items-center gap-1.5 text-[#B85C6A] hover:text-[#633D30] font-medium px-3.5 py-1.5 rounded-full bg-[#F6E3DF] border border-[#C87980]/60 hover:bg-[#E8D5C4]/60 transition"
              >
                <Truck className="w-3.5 h-3.5" />
                Track Order
              </Link>
            </nav>

            {/* Right Action Icons */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/products"
                className="p-2.5 rounded-full text-[#633D30] hover:text-[#B85C6A] hover:bg-[#F6E3DF] border border-transparent hover:border-[#E8D5C4] transition-all duration-200 active:scale-95"
                title="Search products"
                aria-label="Search products"
              >
                <Search className="w-5 h-5" />
              </Link>

              <Link
                href="/track"
                className="sm:hidden p-2 text-[#633D30] hover:text-[#B85C6A] hover:bg-[#F6E3DF] rounded-full transition"
                title="Track Order"
              >
                <Truck className="w-5 h-5" />
              </Link>

              {/* Cart Drawer Trigger Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 rounded-full bg-[#F6E3DF] hover:bg-[#E8D5C4]/80 text-[#633D30] hover:text-[#B85C6A] border border-[#C87980]/50 transition-all duration-200 active:scale-95"
                aria-label="View shopping bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#B85C6A] text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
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
