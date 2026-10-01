import { NextResponse } from "next/server";
import { requestFonepayDynamicQr } from "@/lib/fonepay";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, remarks } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid amount specified for QR payment" },
        { status: 400 }
      );
    }

    const result = await requestFonepayDynamicQr({
      amount: Number(amount),
      remarks: remarks || "Daisy Hub Order",
    });

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to initiate Fonepay payment", details: error.message },
      { status: 500 }
    );
  }
}
