import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pageParams } from "@/lib/pagination";

export async function GET(req: Request) {
  try {
    const page = pageParams(req);
    const include = { _count: { select: { products: true } } };
    if (page) {
      const where = page.search
        ? {
            OR: [
              { name: { contains: page.search, mode: "insensitive" as const } },
              { slug: { contains: page.search, mode: "insensitive" as const } },
            ],
          }
        : {};
      const [items, total] = await Promise.all([
        prisma.productCategory.findMany({
          where,
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          skip: page.offset,
          take: page.limit,
          include,
        }),
        prisma.productCategory.count({ where }),
      ]);
      return NextResponse.json({ items, total, hasMore: page.offset + items.length < total });
    }

    const categories = await prisma.productCategory.findMany({
      orderBy: { createdAt: "asc" },
      include,
    });
    return NextResponse.json(categories);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, showOnHomepage, showOnNavbar, name, image, slug } = body;

    const updated = await prisma.productCategory.update({
      where: { id },
      data: {
        showOnHomepage: showOnHomepage !== undefined ? Boolean(showOnHomepage) : undefined,
        showOnNavbar: showOnNavbar !== undefined ? Boolean(showOnNavbar) : undefined,
        name: name || undefined,
        image: image !== undefined ? image || null : undefined,
        slug: slug?.trim() || undefined,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, slug, image, showOnHomepage = true, showOnNavbar = true } = body;

    if (!name) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }

    const cleanSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    const newCategory = await prisma.productCategory.create({
      data: {
        name,
        slug: cleanSlug,
        image: image || null,
        showOnHomepage: Boolean(showOnHomepage),
        showOnNavbar: Boolean(showOnNavbar),
      },
    });

    return NextResponse.json(newCategory);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Category ID is required" }, { status: 400 });
    }

    await prisma.productCategory.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
