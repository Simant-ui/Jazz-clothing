"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Eye, Heart } from "lucide-react";

export interface ProductColor {
  name: string;
  colorCode: string;
  images: string[];
}

export interface ProductData {
  id: string;
  name: string;
  slug: string;
  price: number | string;
  offerPrice?: number | string | null;
  sku: string;
  quantity: number;
  description: string;
  colors: ProductColor[];
  category?: {
    name: string;
    slug: string;
  };
}

export function ProductCard({ product }: { product: ProductData }) {
  const { addToCart } = useCart();
  const [activeColorIndex, setActiveColorIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const colors = Array.isArray(product.colors) ? product.colors : [];
  const activeColor = colors[activeColorIndex] || colors[0];
  const images = activeColor?.images || [];

  const mainImage = images[0] || "/placeholder-dress.jpg";
  const hoverImage = images[1] || mainImage;

  const regularPrice = Number(product.price);
  const offerPrice = product.offerPrice ? Number(product.offerPrice) : null;
  const currentPrice = offerPrice || regularPrice;
  const hasDiscount = offerPrice && offerPrice < regularPrice;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - offerPrice) / regularPrice) * 100)
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      productId: product.id,
      productName: product.name,
      productPrice: currentPrice,
      productQuantity: 1,
      selectedColor: activeColor
        ? { name: activeColor.name, colorCode: activeColor.colorCode }
        : undefined,
      image: mainImage,
      slug: product.slug,
    });
  };

  return (
    <div
      className="group relative bg-white rounded-2xl overflow-hidden border border-pink-100/80 hover:border-pink-200 transition-all duration-300 hover:shadow-xl hover:shadow-pink-100 flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image container */}
      <Link href={`/product/${product.slug}`} className="relative aspect-[3/4] w-full overflow-hidden bg-pink-50/50 block">
        {/* Discount Badge */}
        {hasDiscount && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-bold bg-pink-600 text-white shadow-md shadow-pink-300">
            {discountPercent}% OFF
          </span>
        )}

        {/* Primary and secondary hover image */}
        <img
          src={isHovered && images.length > 1 ? hoverImage : mainImage}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Hover Quick Actions */}
        <div className="absolute inset-x-0 bottom-3 px-3 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          <button
            onClick={handleQuickAdd}
            className="w-full py-2.5 px-4 rounded-xl bg-white/95 hover:bg-pink-600 hover:text-white text-stone-900 font-semibold text-xs shadow-lg backdrop-blur-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 border border-pink-100"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Quick Add</span>
          </button>
        </div>
      </Link>

      {/* Details */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category */}
        {product.category && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-pink-500 mb-1">
            {product.category.name}
          </span>
        )}

        {/* Title */}
        <Link
          href={`/product/${product.slug}`}
          className="font-serif text-sm font-medium text-stone-900 hover:text-pink-600 transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        {/* Color swatches */}
        {colors.length > 0 && (
          <div className="flex items-center gap-1.5 my-2">
            {colors.map((c, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveColorIndex(idx);
                }}
                className={`w-3.5 h-3.5 rounded-full border transition-all ${
                  activeColorIndex === idx
                    ? "ring-2 ring-pink-500 scale-110 border-white"
                    : "border-stone-300 hover:scale-105"
                }`}
                style={{ backgroundColor: c.colorCode }}
                title={c.name}
              />
            ))}
            <span className="text-[10px] text-stone-400 ml-1">
              {colors.length} {colors.length === 1 ? "color" : "colors"}
            </span>
          </div>
        )}

        {/* Pricing */}
        <div className="mt-auto pt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-pink-600">
            Rs. {currentPrice.toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-xs text-stone-400 line-through">
              Rs. {regularPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
