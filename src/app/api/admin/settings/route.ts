import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { testFonepayCredentials } from "@/lib/fonepay";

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

    // Fonepay credentials are only saved if a Rs. 1 test QR can be generated with them.
    if (fonepayConfig) {
      const keys = ["merchantCode", "username", "password", "apiKey"] as const;
      const filled = keys.filter((k) => String(fonepayConfig[k] ?? "").trim());
      if (filled.length > 0) {
        if (filled.length < keys.length) {
          return NextResponse.json(
            { error: "Enter merchant code, username, password and API key (or leave all four blank)." },
            { status: 400 }
          );
        }
        try {
          await testFonepayCredentials({
            merchantCode: fonepayConfig.merchantCode.trim(),
            username: fonepayConfig.username.trim(),
            password: fonepayConfig.password,
            apiKey: fonepayConfig.apiKey.trim(),
          });
        } catch (e: any) {
          const cause = e.cause?.code ? ` (${e.cause.code})` : "";
          return NextResponse.json(
            { error: `Fonepay rejected these credentials: ${e.message}${cause}. Settings were not saved.` },
            { status: 400 }
          );
        }
      }
    }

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
          insideValleyDeliveryCharge: Number(insideValleyDeliveryCharge ?? 100),
          outsideValleyDeliveryCharge: Number(outsideValleyDeliveryCharge ?? 200),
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
