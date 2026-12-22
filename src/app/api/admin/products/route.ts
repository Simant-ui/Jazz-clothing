import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limitParam = searchParams.get("limit");

    // Paginated + searchable mode (used by the admin products table)
    if (limitParam) {
      const limit = Math.min(Math.max(Number(limitParam) || 10, 1), 50);
      const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);
      const search = (searchParams.get("search") || "").trim();

      const where = search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" as const } },
              { sku: { contains: search, mode: "insensitive" as const } },
              { category: { name: { contains: search, mode: "insensitive" as const } } },
            ],
          }
        : {};

      const [items, total] = await Promise.all([
        prisma.product.findMany({
          where,
          include: { category: true },
          orderBy: [{ createdAt: "desc" }, { id: "asc" }],
          skip: offset,
          take: limit,
        }),
        prisma.product.count({ where }),
      ]);

      return NextResponse.json({ items, total, hasMore: offset + items.length < total });
    }

    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      categoryId,
      price,
      offerPrice,
      colors,
      sku,
      slug,
      quantity = 0,
      description,
    } = body;

    const newProduct = await prisma.product.create({
      data: {
        name,
        categoryId,
        price: Number(price),
        offerPrice: offerPrice ? Number(offerPrice) : null,
        colors: colors || [],
        sku,
        slug,
        quantity: Number(quantity),
        description: description || "",
      },
    });

    return NextResponse.json(newProduct);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
