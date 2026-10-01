import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles, Layers } from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "All Categories & Collections | Daisy Hub",
  description: "Browse all ladies couture categories: dresses, co-ord sets, tops, and trousers.",
};

export default async function CategoriesPage() {
  const categories = await prisma.productCategory.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-600 hover:text-pink-700 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-pink-100 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-pink-600">
              Daisy Hub Couture
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 mt-1">
              All Categories & Collections
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Browse our complete catalog of handcrafted ladies fashion and timeless staples.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-pink-100 text-pink-700 self-start sm:self-auto">
            {categories.length} Collections
          </span>
        </div>
      </div>

      {/* Grid of Categories */}
      {categories.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-pink-50 text-pink-400 flex items-center justify-center mx-auto mb-4">
            <Layers className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-stone-800">No categories found</h3>
          <p className="text-xs text-stone-500 mt-1">Categories will appear here once created.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group relative rounded-3xl overflow-hidden aspect-[3/4] bg-pink-50 shadow-sm hover:shadow-2xl transition-all duration-500 border border-pink-100 flex flex-col justify-end p-6"
            >
              {/* Background Image */}
              {cat.image ? (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                />
              ) : (
                <div className="absolute inset-0 bg-pink-100 flex items-center justify-center text-pink-300">
                  <Sparkles className="w-12 h-12" />
                </div>
              )}

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/30 to-transparent group-hover:from-stone-950/90 transition-colors" />

              {/* Content */}
              <div className="relative z-10 space-y-1.5 text-white">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-pink-300">
                  {cat._count?.products ?? 0} {cat._count?.products === 1 ? "design" : "designs"}
                </span>
                <h3 className="font-serif text-2xl font-bold text-white group-hover:text-pink-200 transition-colors">
                  {cat.name}
                </h3>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 group-hover:text-pink-300 group-hover:translate-x-1 transition-all">
                    Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
