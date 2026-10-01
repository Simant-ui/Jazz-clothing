import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductData } from "@/components/ProductCard";
import type { Metadata } from "next";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });

  if (!product) return { title: "Product Not Found | Daisy Hub" };

  return {
    title: `${product.name} | Daisy Hub Ladies Couture`,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: {
        select: { name: true, slug: true },
      },
    },
  });

  if (!product) {
    notFound();
  }

  // Fetch related products of the same category
  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    take: 4,
    include: {
      category: {
        select: { name: true, slug: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const productData: ProductData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: Number(product.price),
    offerPrice: product.offerPrice ? Number(product.offerPrice) : null,
    sku: product.sku,
    quantity: product.quantity,
    description: product.description,
    colors: (product.colors as any) || [],
    category: product.category,
  };

  const relatedData: ProductData[] = related.map((p) => ({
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

  return <ProductDetailClient product={productData} relatedProducts={relatedData} />;
}
