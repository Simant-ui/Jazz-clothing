import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const navbarOnly = searchParams.get("navbar") === "true";
    const homepageOnly = searchParams.get("homepage") === "true";

    const where: any = {};
    if (navbarOnly) where.showOnNavbar = true;
    if (homepageOnly) where.showOnHomepage = true;

    const categories = await prisma.productCategory.findMany({
      where,
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(categories);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
