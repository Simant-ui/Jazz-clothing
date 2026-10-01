import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductCard, ProductData } from "@/components/ProductCard";
import Link from "next/link";
import { Sparkles, ArrowLeft } from "lucide-react";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;

  const category = await prisma.productCategory.findUnique({
    where: { slug },
  });

  if (!category) {
    notFound();
  }

  const products = await prisma.product.findMany({
    where: { categoryId: category.id },
    include: {
      category: {
        select: { name: true, slug: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const productList: ProductData[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    offerPrice: p.offerPrice ? Number(p.offerPrice) : null,
    sku: p.sku,
    quantity: p.quantity,
    description: p.description,
    colors: (p.colors as any) || [],
    category: p.category,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Category Header */}
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-600 hover:text-pink-700 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-pink-100 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-pink-500">
              Daisy Hub Collection
            </span>
            <h1 className="text-3xl font-serif font-bold text-stone-900 mt-1">
              {category.name}
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Showing {productList.length} handcrafted pieces
            </p>
          </div>
        </div>
      </div>

      {/* Grid */}
      {productList.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-pink-50 text-pink-400 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-stone-800">No products found in this category</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            We are currently crafting new designs for this collection. Please check back soon!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {productList.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
