import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.settings.findFirst();
    return NextResponse.json(settings);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const {
      insideValleyDeliveryCharge,
      outsideValleyDeliveryCharge,
      homepageSections,
      fonepayConfig,
      smtpConfig,
    } = body;

    let settings = await prisma.settings.findFirst();

    if (settings) {
      settings = await prisma.settings.update({
        where: { id: settings.id },
        data: {
          insideValleyDeliveryCharge:
            insideValleyDeliveryCharge !== undefined
              ? Number(insideValleyDeliveryCharge)
              : undefined,
          outsideValleyDeliveryCharge:
            outsideValleyDeliveryCharge !== undefined
              ? Number(outsideValleyDeliveryCharge)
              : undefined,
          homepageSections: homepageSections !== undefined ? homepageSections : undefined,
          fonepayConfig: fonepayConfig !== undefined ? fonepayConfig : undefined,
          smtpConfig: smtpConfig !== undefined ? smtpConfig : undefined,
        },
      });
    } else {
      settings = await prisma.settings.create({
        data: {
          insideValleyDeliveryCharge: Number(insideValleyDeliveryCharge || 100),
          outsideValleyDeliveryCharge: Number(outsideValleyDeliveryCharge || 200),
          homepageSections: homepageSections || [],
          fonepayConfig: fonepayConfig || null,
          smtpConfig: smtpConfig || null,
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
