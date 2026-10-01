"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductCard, ProductData } from "@/components/ProductCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
  ArrowUpDown,
  Tag,
  Check,
} from "lucide-react";

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  count: number;
}

interface Props {
  initialProducts: ProductData[];
  categories: CategoryOption[];
  minCatalogPrice: number;
  maxCatalogPrice: number;
}

export function ProductsListingClient({
  initialProducts,
  categories,
  minCatalogPrice,
  maxCatalogPrice,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL query params
  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";
  const initialSort = searchParams.get("sort") || "recommended";
  const initialMinPrice = searchParams.get("minPrice")
    ? Number(searchParams.get("minPrice"))
    : minCatalogPrice;
  const initialMaxPrice = searchParams.get("maxPrice")
    ? Number(searchParams.get("maxPrice"))
    : maxCatalogPrice;

  // State
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortOption, setSortOption] = useState<string>(initialSort);
  const [minPrice, setMinPrice] = useState<number>(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState<number>(initialMaxPrice);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Sync URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== "all") {
      params.set("category", selectedCategory);
    }
    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim());
    }
    if (sortOption && sortOption !== "recommended") {
      params.set("sort", sortOption);
    }
    if (minPrice > minCatalogPrice) {
      params.set("minPrice", String(minPrice));
    }
    if (maxPrice < maxCatalogPrice) {
      params.set("maxPrice", String(maxPrice));
    }

    const queryString = params.toString();
    const newUrl = queryString ? `/products?${queryString}` : "/products";
    window.history.replaceState(null, "", newUrl);
  }, [selectedCategory, searchQuery, sortOption, minPrice, maxPrice, minCatalogPrice, maxCatalogPrice]);

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortOption("recommended");
    setMinPrice(minCatalogPrice);
    setMaxPrice(maxCatalogPrice);
  };

  const isFiltered =
    selectedCategory !== "all" ||
    searchQuery.trim() !== "" ||
    sortOption !== "recommended" ||
    minPrice > minCatalogPrice ||
    maxPrice < maxCatalogPrice;

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((p) => {
        // Category filter
        if (selectedCategory !== "all") {
          if (p.category?.slug !== selectedCategory) {
            return false;
          }
        }

        // Search query filter (matches name, description, SKU, or category)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const nameMatch = p.name.toLowerCase().includes(q);
          const descMatch = p.description?.toLowerCase().includes(q);
          const skuMatch = p.sku?.toLowerCase().includes(q);
          const catMatch = p.category?.name?.toLowerCase().includes(q);
          if (!nameMatch && !descMatch && !skuMatch && !catMatch) {
            return false;
          }
        }

        // Price range filter
        const effectivePrice = Number(p.offerPrice || p.price);
        if (effectivePrice < minPrice || effectivePrice > maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = Number(a.offerPrice || a.price);
        const priceB = Number(b.offerPrice || b.price);

        switch (sortOption) {
          case "a-z":
            return a.name.localeCompare(b.name);
          case "z-a":
            return b.name.localeCompare(a.name);
          case "low-to-high":
            return priceA - priceB;
          case "high-to-low":
            return priceB - priceA;
          case "recommended":
          default:
            return 0; // Natural database order (latest)
        }
      });
  }, [initialProducts, selectedCategory, searchQuery, sortOption, minPrice, maxPrice]);

  // Shared Filter UI Controls
  const renderFilterControls = (isMobile = false) => (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-900 flex items-center justify-between">
          <span>Categories</span>
          <Tag className="w-3.5 h-3.5 text-pink-500" />
        </label>

        <div className="space-y-1">
          {/* All Categories Option */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              if (isMobile) setIsMobileFilterOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
              selectedCategory === "all"
                ? "bg-pink-600 text-white shadow-xs font-semibold"
                : "text-stone-700 hover:bg-pink-50/70 hover:text-pink-700"
            }`}
          >
            <span className="flex items-center gap-2">
              {selectedCategory === "all" && <Check className="w-3.5 h-3.5" />}
              All Categories
            </span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                selectedCategory === "all"
                  ? "bg-white/20 text-white"
                  : "bg-stone-100 text-stone-500"
              }`}
            >
              {initialProducts.length}
            </span>
          </button>

          {/* Individual Categories */}
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  if (isMobile) setIsMobileFilterOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isSelected
                    ? "bg-pink-600 text-white shadow-xs font-semibold"
                    : "text-stone-700 hover:bg-pink-50/70 hover:text-pink-700"
                }`}
              >
                <span className="flex items-center gap-2">
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  {cat.name}
                </span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-4 pt-5 border-t border-pink-100">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-stone-900">
            Price Range
          </label>
          <span className="text-xs font-semibold text-pink-600">
            Rs. {minPrice.toLocaleString()} - Rs. {maxPrice.toLocaleString()}
          </span>
        </div>

        {/* Price Inputs */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10px] text-stone-500 block mb-1">Min Price</span>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-medium">
                Rs.
              </span>
              <input
                type="number"
                min={minCatalogPrice}
                max={maxPrice}
                value={minPrice}
                onChange={(e) => setMinPrice(Math.max(0, Number(e.target.value)))}
                className="w-full pl-8 pr-2 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-pink-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <span className="text-[10px] text-stone-500 block mb-1">Max Price</span>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-medium">
                Rs.
              </span>
              <input
                type="number"
                min={minPrice}
                max={maxCatalogPrice * 2}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Math.max(minPrice, Number(e.target.value)))}
                className="w-full pl-8 pr-2 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-pink-500 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Quick Price Presets */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setMinPrice(minCatalogPrice);
              setMaxPrice(2500);
            }}
            className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
              minPrice === minCatalogPrice && maxPrice === 2500
                ? "bg-pink-100 border-pink-300 text-pink-700 font-semibold"
                : "border-stone-200 text-stone-600 hover:bg-pink-50"
            }`}
          >
            Under Rs. 2.5k
          </button>
          <button
            type="button"
            onClick={() => {
              setMinPrice(2500);
              setMaxPrice(4000);
            }}
            className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
              minPrice === 2500 && maxPrice === 4000
                ? "bg-pink-100 border-pink-300 text-pink-700 font-semibold"
                : "border-stone-200 text-stone-600 hover:bg-pink-50"
            }`}
          >
            Rs. 2.5k - 4k
          </button>
          <button
            type="button"
            onClick={() => {
              setMinPrice(4000);
              setMaxPrice(maxCatalogPrice);
            }}
            className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
              minPrice === 4000 && maxPrice === maxCatalogPrice
                ? "bg-pink-100 border-pink-300 text-pink-700 font-semibold"
                : "border-stone-200 text-stone-600 hover:bg-pink-50"
            }`}
          >
            Above Rs. 4k
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={
          selectedCategory !== "all"
            ? [
                { label: "Shop All Products", href: "/products" },
                {
                  label:
                    categories.find((c) => c.slug === selectedCategory)?.name ||
                    selectedCategory,
                },
              ]
            : [{ label: "Shop All Products" }]
        }
      />

      {/* Main Responsive Flex Layout */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* ===================== DESKTOP LEFT SIDEBAR: FILTERS ===================== */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="bg-white rounded-3xl border border-pink-100/90 p-6 shadow-xs space-y-6 sticky top-24">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-pink-100">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-pink-600" />
                <h3 className="font-serif font-bold text-stone-900 text-base">Filters</h3>
              </div>
              {isFiltered && (
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-pink-600 hover:text-pink-700 flex items-center gap-1 transition"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            {/* Desktop Filter Controls */}
            {renderFilterControls(false)}
          </div>
        </aside>

        {/* ===================== MOBILE FILTER DRAWER ===================== */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            {/* Backdrop */}
            <div
              onClick={() => setIsMobileFilterOpen(false)}
              className="fixed inset-0 bg-stone-950/40 backdrop-blur-xs transition-opacity"
            />

            {/* Slide-in Panel */}
            <div className="relative w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl p-6 overflow-y-auto flex flex-col justify-between z-10 animate-in slide-in-from-right duration-300">
              <div className="space-y-6">
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-4 border-b border-pink-100">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-pink-600" />
                    <h3 className="font-serif font-bold text-stone-900 text-lg">Filters</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    {isFiltered && (
                      <button
                        onClick={handleResetFilters}
                        className="text-xs font-semibold text-pink-600 hover:text-pink-700 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset
                      </button>
                    )}
                    <button
                      onClick={() => setIsMobileFilterOpen(false)}
                      className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Mobile Filter Controls */}
                {renderFilterControls(true)}
              </div>

              {/* Bottom Apply Button */}
              <div className="pt-6 border-t border-stone-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-2xl font-semibold text-sm shadow-md shadow-pink-200 active:scale-95 transition"
                >
                  Apply Filters ({filteredProducts.length} Results)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===================== RIGHT SIDE: SEARCH BAR, SORT & PRODUCTS ===================== */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Search & Sort Controls Bar */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-pink-100/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dresses, co-ords, tops, styles..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 text-xs sm:text-sm text-stone-800 placeholder-stone-400 transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-0.5 rounded-full"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Sort Selector & Mobile Filter Trigger */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Mobile Filter Button */}
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 text-xs font-semibold shadow-2xs transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                  {selectedCategory !== "all" && (
                    <span className="w-2 h-2 rounded-full bg-pink-600" />
                  )}
                </button>

                {/* Sort Dropdown */}
                <div className="relative">
                  <select
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                    className="appearance-none bg-stone-50 hover:bg-stone-100/70 border border-stone-200 text-stone-800 text-xs font-medium py-2.5 pl-3.5 pr-8 rounded-2xl focus:bg-white focus:border-pink-500 focus:outline-none transition cursor-pointer"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="a-z">A to Z</option>
                    <option value="z-a">Z to A</option>
                    <option value="low-to-high">Price: Low to High</option>
                    <option value="high-to-low">Price: High to Low</option>
                  </select>
                  <ArrowUpDown className="w-3.5 h-3.5 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Active Filter Chips & Result Counter */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs text-stone-600">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-stone-800">
                  Showing {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"}
                </span>

                {selectedCategory !== "all" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-50 border border-pink-200 text-pink-700 font-medium text-[11px]">
                    Category:{" "}
                    {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
                    <button
                      onClick={() => setSelectedCategory("all")}
                      className="hover:text-pink-900 ml-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {searchQuery.trim() && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-50 border border-pink-200 text-pink-700 font-medium text-[11px]">
                    Search: "{searchQuery}"
                    <button onClick={() => setSearchQuery("")} className="hover:text-pink-900 ml-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {(minPrice > minCatalogPrice || maxPrice < maxCatalogPrice) && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-50 border border-pink-200 text-pink-700 font-medium text-[11px]">
                    Price: Rs. {minPrice.toLocaleString()} - {maxPrice.toLocaleString()}
                    <button
                      onClick={() => {
                        setMinPrice(minCatalogPrice);
                        setMaxPrice(maxCatalogPrice);
                      }}
                      className="hover:text-pink-900 ml-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              {isFiltered && (
                <button
                  onClick={handleResetFilters}
                  className="text-pink-600 hover:text-pink-700 font-semibold text-[11px] underline underline-offset-2"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>

          {/* ===================== PRODUCT GRID ===================== */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white rounded-3xl border border-pink-100 p-12 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-full bg-pink-50 text-pink-400 flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-serif font-bold text-stone-900">
                  No styles match your filters
                </h3>
                <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto">
                  Try adjusting your search terms or expanding your price range to discover our luxury collection.
                </p>
              </div>
              <button
                onClick={handleResetFilters}
                className="px-6 py-2.5 rounded-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold shadow-md shadow-pink-200 transition"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
