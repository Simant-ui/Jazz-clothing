import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, categoryId, price, offerPrice, colors, sku, slug, quantity, description } =
      body;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name,
        categoryId: categoryId || null,
        price: Number(price),
        offerPrice: offerPrice !== undefined && offerPrice !== null ? Number(offerPrice) : null,
        colors: colors || [],
        sku,
        slug,
        quantity: Number(quantity),
        description: description || "",
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
