import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface Params {
  params: Promise<{ orderId: string }>;
}

export async function GET(req: Request, { params }: Params) {
  try {
    const { orderId } = await params;

    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { orderId: orderId.trim().toUpperCase() },
    });

    if (!order) {
      return NextResponse.json(
        { error: "No order found with this tracking ID" },
        { status: 404 }
      );
    }

    return NextResponse.json(order);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to retrieve order", details: error.message },
      { status: 500 }
    );
  }
}
