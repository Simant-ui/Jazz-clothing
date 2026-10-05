import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pageParams } from "@/lib/pagination";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const isExport = url.searchParams.get("export") === "true";
    const page = pageParams(req);

    if (page || isExport) {
      const search = (page?.search ?? url.searchParams.get("search") ?? "").trim();
      const status = (page?.status ?? url.searchParams.get("status") ?? "all").trim();
      const startDate = (page?.startDate ?? url.searchParams.get("startDate") ?? "").trim();
      const endDate = (page?.endDate ?? url.searchParams.get("endDate") ?? "").trim();

      const where: any = {};
      if (status && status !== "all") where.orderStatus = status;
      if (search) {
        where.OR = [
          { orderId: { contains: search } },
          { customerName: { contains: search } },
          { phoneNumber: { contains: search } },
          { email: { contains: search } },
        ];
      }
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          where.createdAt.gte = start;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          where.createdAt.lte = end;
        }
      }

      if (isExport) {
        const items = await prisma.order.findMany({
          where,
          orderBy: [{ createdAt: "desc" }, { id: "asc" }],
          take: 10000,
        });
        return NextResponse.json({ items, total: items.length });
      }

      const [items, total] = await Promise.all([
        prisma.order.findMany({
          where,
          orderBy: [{ createdAt: "desc" }, { id: "asc" }],
          skip: page!.offset,
          take: page!.limit,
        }),
        prisma.order.count({ where }),
      ]);
      return NextResponse.json({ items, total, hasMore: page!.offset + items.length < total });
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

    const ALLOWED_STATUSES = ["processing", "out_for_delivery", "cancelled"];
    if (orderStatus && !ALLOWED_STATUSES.includes(orderStatus)) {
      return NextResponse.json(
        { error: `Invalid status: ${orderStatus}. Allowed: ${ALLOWED_STATUSES.join(", ")}` },
        { status: 400 }
      );
    }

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
