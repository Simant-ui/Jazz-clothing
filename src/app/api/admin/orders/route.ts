import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pageParams } from "@/lib/pagination";

export async function GET(req: Request) {
  try {
    const page = pageParams(req);
    if (page) {
      const where: any = {};
      if (page.status !== "all") where.orderStatus = page.status;
      if (page.search) {
        where.OR = [
          { orderId: { contains: page.search } },
          { customerName: { contains: page.search } },
          { phoneNumber: { contains: page.search } },
          { email: { contains: page.search } },
        ];
      }
      const [items, total] = await Promise.all([
        prisma.order.findMany({
          where,
          orderBy: [{ createdAt: "desc" }, { id: "asc" }],
          skip: page.offset,
          take: page.limit,
        }),
        prisma.order.count({ where }),
      ]);
      return NextResponse.json({ items, total, hasMore: page.offset + items.length < total });
    }

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, orderStatus } = body;

    const updated = await prisma.order.update({
      where: { id },
      data: { orderStatus },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    await prisma.order.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
