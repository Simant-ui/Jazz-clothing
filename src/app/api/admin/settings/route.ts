import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { testFonepayCredentials } from "@/lib/fonepay";
import { NEPAL_DISTRICTS, type DistrictCharges } from "@/lib/districts";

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
      districtCharges,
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

    // Keep only known districts with a valid non-negative charge.
    let cleanCharges: DistrictCharges | undefined;
    if (districtCharges !== undefined) {
      cleanCharges = {};
      for (const d of NEPAL_DISTRICTS) {
        const e = districtCharges?.[d];
        if (!e) continue;
        const charge = Number(e.charge);
        if (!Number.isFinite(charge) || charge < 0) {
          return NextResponse.json({ error: `Invalid delivery charge for ${d}` }, { status: 400 });
        }
        cleanCharges[d] = { charge, enabled: e.enabled !== false, cod: e.cod === true };
      }
    }

    let settings = await prisma.settings.findFirst();

    if (settings) {
      settings = await prisma.settings.update({
        where: { id: settings.id },
        data: {
          districtCharges: cleanCharges,
          homepageSections: homepageSections !== undefined ? homepageSections : undefined,
          fonepayConfig: fonepayConfig !== undefined ? fonepayConfig : undefined,
          smtpConfig: smtpConfig !== undefined ? smtpConfig : undefined,
        },
      });
    } else {
      settings = await prisma.settings.create({
        data: {
          districtCharges: cleanCharges ?? {},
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
