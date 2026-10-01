"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import { ProductCard, ProductColor, ProductData } from "@/components/ProductCard";
import {
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  Plus,
  Minus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

interface ProductDetailClientProps {
  product: ProductData;
  relatedProducts: ProductData[];
}

export function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const { addToCart } = useCart();
  const router = useRouter();

  const colors = Array.isArray(product.colors) ? product.colors : [];
  // First color is default selected
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const activeColor = colors[selectedColorIndex] || colors[0];

  // Images for the active color
  const colorImages = activeColor?.images || [];
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  // If user changes color, reset active image index to 0
  const handleSelectColor = (index: number) => {
    setSelectedColorIndex(index);
    setActiveImageIndex(0);
  };

  const regularPrice = Number(product.price);
  const offerPrice = product.offerPrice ? Number(product.offerPrice) : null;
  const currentPrice = offerPrice || regularPrice;
  const hasDiscount = offerPrice && offerPrice < regularPrice;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - offerPrice) / regularPrice) * 100)
    : 0;

  const currentDisplayImage =
    colorImages[activeImageIndex] || colorImages[0] || "/placeholder-dress.jpg";

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      productName: product.name,
      productPrice: currentPrice,
      productQuantity: quantity,
      selectedColor: activeColor
        ? { name: activeColor.name, colorCode: activeColor.colorCode }
        : undefined,
      image: currentDisplayImage,
      slug: product.slug,
    });
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  const handleBuyNow = () => {
    addToCart({
      productId: product.id,
      productName: product.name,
      productPrice: currentPrice,
      productQuantity: quantity,
      selectedColor: activeColor
        ? { name: activeColor.name, colorCode: activeColor.colorCode }
        : undefined,
      image: currentDisplayImage,
      slug: product.slug,
    });
    router.push("/checkout");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-stone-500">
        <Link href="/" className="hover:text-pink-600 transition">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link
              href={`/category/${product.category.slug}`}
              className="hover:text-pink-600 transition"
            >
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-stone-800 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Side: Images for selected color */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[3/4] sm:aspect-[4/5] rounded-3xl overflow-hidden bg-pink-50 border border-pink-100 shadow-lg">
            {hasDiscount && (
              <span className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full text-xs font-bold bg-pink-600 text-white shadow-md">
                {discountPercent}% OFF
              </span>
            )}
            <img
              src={currentDisplayImage}
              alt={`${product.name} - ${activeColor?.name || ""}`}
              className="w-full h-full object-cover object-center transition-all duration-300"
            />
          </div>

          {/* Color Images Thumbnails */}
          {colorImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {colorImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-20 h-24 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    activeImageIndex === idx
                      ? "border-pink-600 ring-2 ring-pink-200 scale-102"
                      : "border-pink-100 hover:border-pink-300 opacity-80 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Product Details & Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            {product.category && (
              <span className="text-xs font-bold uppercase tracking-wider text-pink-500">
                {product.category.name}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">
              {product.name}
            </h1>
            <p className="text-xs text-stone-400 mt-1">SKU: {product.sku}</p>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 p-4 rounded-2xl bg-pink-50/50 border border-pink-100">
            <span className="text-2xl sm:text-3xl font-bold text-pink-600">
              Rs. {currentPrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-base text-stone-400 line-through">
                Rs. {regularPrice.toLocaleString()}
              </span>
            )}
            {hasDiscount && (
              <span className="ml-auto text-xs font-semibold text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full">
                Save Rs. {(regularPrice - (offerPrice || 0)).toLocaleString()}
              </span>
            )}
          </div>

          {/* Color Selection Chips */}
          {colors.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-stone-800">
                  Select Color:{" "}
                  <span className="text-pink-600 font-bold">{activeColor?.name}</span>
                </span>
                <span className="text-xs text-stone-500">{colors.length} options</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {colors.map((c, idx) => {
                  const isSelected = selectedColorIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectColor(idx)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                        isSelected
                          ? "bg-pink-50 border-pink-500 text-pink-800 ring-2 ring-pink-200 shadow-xs"
                          : "bg-white border-stone-200 text-stone-700 hover:border-pink-300"
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-stone-300 shrink-0"
                        style={{ backgroundColor: c.colorCode }}
                      />
                      <span>{c.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-pink-600 ml-1" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-stone-700">Quantity</label>
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-pink-200 rounded-xl bg-white p-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-stone-600 hover:text-pink-600 transition rounded-lg hover:bg-pink-50"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-stone-800 min-w-10 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 text-stone-600 hover:text-pink-600 transition rounded-lg hover:bg-pink-50"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> In Stock & Ready to Ship
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <button
              onClick={handleAddToCart}
              className={`w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-pink-200 transition-all hover:scale-[1.01] active:scale-[0.99] ${
                addedAnimation ? "ring-4 ring-pink-300" : ""
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{addedAnimation ? "Added to Bag!" : "Add to Shopping Bag"}</span>
            </button>

            <button
              onClick={handleBuyNow}
              className="w-full py-3.5 px-6 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-medium text-sm transition-all shadow-md active:scale-[0.99]"
            >
              Buy It Now
            </button>
          </div>

          {/* Value Badges */}
          <div className="border-t border-pink-100 pt-6 space-y-3 text-xs text-stone-600">
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-pink-500 shrink-0" />
              <span>Inside Kathmandu Valley (Rs. 100) • Outside Kathmandu Valley (Overall Nepal) (Rs. 200)</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-pink-500 shrink-0" />
              <span>Fonepay Dynamic QR & Cash on Delivery Available</span>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="w-4 h-4 text-pink-500 shrink-0" />
              <span>Easy 7-day size exchange & reliable support</span>
            </div>
          </div>

          {/* Rich Description */}
          <div className="border-t border-pink-100 pt-6 space-y-2">
            <h3 className="font-serif font-bold text-stone-900 text-sm">Product Description</h3>
            <div className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products from same category */}
      {relatedProducts.length > 0 && (
        <section className="pt-10 border-t border-pink-100 space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-pink-500">
                Recommendations
              </span>
              <h2 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                You May Also Like
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
