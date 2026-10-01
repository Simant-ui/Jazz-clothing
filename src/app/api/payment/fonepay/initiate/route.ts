import { NextResponse } from "next/server";
import { isFonepayEnabled, requestFonepayDynamicQr } from "@/lib/fonepay";

export async function POST(req: Request) {
  try {
    if (!(await isFonepayEnabled())) {
      return NextResponse.json({ error: "Fonepay payments are currently disabled" }, { status: 403 });
    }

    const { amount, remarks } = await req.json();
    const value = Number(amount);

    if (!value || value <= 0) {
      return NextResponse.json({ error: "Invalid amount specified for QR payment" }, { status: 400 });
    }

    const result = await requestFonepayDynamicQr({ amount: value, remarks });
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error("Fonepay initiate failed:", error.message, error.cause?.code || error.cause?.message || "");
    return NextResponse.json(
      { success: false, error: "Could not generate Fonepay QR. Please try again or choose Cash on Delivery." },
      { status: 502 }
    );
  }
}
