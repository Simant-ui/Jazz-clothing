import { NextResponse } from "next/server";
import { isFonepayPaid, readPaymentToken } from "@/lib/fonepay";

/** Called when the websocket reports a status change, or when the customer clicks "Check Status". */
export async function POST(req: Request) {
  try {
    const { paymentToken } = await req.json();
    const token = readPaymentToken(paymentToken);
    if (!token) {
      return NextResponse.json({ error: "Invalid or expired payment session" }, { status: 400 });
    }

    const paid = await isFonepayPaid(token.prn);
    return NextResponse.json({ success: true, paymentStatus: paid ? "success" : "pending" });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to verify Fonepay transaction" }, { status: 500 });
  }
}
