import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pageParams } from "@/lib/pagination";

export async function GET(req: Request) {
  try {
    const page = pageParams(req);
    if (page) {
      const where: any = {};
      if (page.status === "unread") where.isRead = false;
      if (page.search) {
        where.OR = [
          { name: { contains: page.search, mode: "insensitive" } },
          { email: { contains: page.search, mode: "insensitive" } },
          { subject: { contains: page.search, mode: "insensitive" } },
          { message: { contains: page.search, mode: "insensitive" } },
        ];
      }
      const [items, total] = await Promise.all([
        prisma.message.findMany({
          where,
          orderBy: [{ createdAt: "desc" }, { id: "asc" }],
          skip: page.offset,
          take: page.limit,
        }),
        prisma.message.count({ where }),
      ]);
      return NextResponse.json({ items, total, hasMore: page.offset + items.length < total });
    }

    const messages = await prisma.message.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(messages);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, isRead } = await req.json();
    const updated = await prisma.message.update({ where: { id }, data: { isRead: !!isRead } });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    await prisma.message.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
