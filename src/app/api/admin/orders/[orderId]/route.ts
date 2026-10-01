import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface Params {
  params: Promise<{ orderId: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  try {
    const { orderId } = await params;
    const order = await prisma.order.findUnique({
      where: { orderId: orderId.trim().toUpperCase() },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const items = (order.orderItems as any[]) || [];
    const products = await prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
      select: { id: true, slug: true, sku: true, colors: true },
    });
    const byId = new Map(products.map((p) => [p.id, p]));

    const orderItems = items.map((i) => {
      const p = byId.get(i.productId);
      const colors = ((p?.colors as any[]) || []) as Array<{ name?: string; images?: string[] }>;
      const match = colors.find((c) => c.name === i.selectedColor) || colors[0];
      return {
        ...i,
        sku: p?.sku ?? null,
        slug: p?.slug ?? null,
        image: match?.images?.[0] ?? null,
      };
    });

    return NextResponse.json({ ...order, orderItems });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
