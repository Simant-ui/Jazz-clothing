import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.productCategory.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
    return NextResponse.json(categories);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, showOnHomepage, showOnNavbar, name, image } = body;

    const updated = await prisma.productCategory.update({
      where: { id },
      data: {
        showOnHomepage: showOnHomepage !== undefined ? Boolean(showOnHomepage) : undefined,
        showOnNavbar: showOnNavbar !== undefined ? Boolean(showOnNavbar) : undefined,
        name: name || undefined,
        image: image || undefined,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
