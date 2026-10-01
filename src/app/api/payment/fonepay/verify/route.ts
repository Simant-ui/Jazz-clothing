import { NextResponse } from "next/server";
import { checkFonepayPaymentStatus } from "@/lib/fonepay";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prn } = body;

    if (!prn) {
      return NextResponse.json({ error: "Missing PRN parameter" }, { status: 400 });
    }

    const result = await checkFonepayPaymentStatus(prn);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to verify Fonepay transaction", details: error.message },
      { status: 500 }
    );
  }
}
