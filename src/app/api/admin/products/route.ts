import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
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
