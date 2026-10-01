import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.settings.findFirst();
    return NextResponse.json({
      insideValleyDeliveryCharge: Number(settings?.insideValleyDeliveryCharge ?? 100),
      outsideValleyDeliveryCharge: Number(settings?.outsideValleyDeliveryCharge ?? 200),
      fonepayEnabled: (settings?.fonepayConfig as { enabled?: boolean } | null)?.enabled !== false,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch settings", details: error.message },
      { status: 500 }
    );
  }
}
