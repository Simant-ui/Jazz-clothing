import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateUniqueOrderId } from "@/lib/orderId";
import { sendOrderConfirmation } from "@/lib/mailer";
import { NEPAL_DISTRICTS, getDistrictRate, isInsideValleyDistrict } from "@/lib/districts";
import { isFonepayEnabled, isFonepayPaid, readPaymentToken } from "@/lib/fonepay";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      phoneNumber,
      email,
      deliveryAddress,
      district,
      specialRequest,
      paymentMethod = "cash_on_delivery",
      orderItems,
      paymentToken,
    } = body;

    // Basic validation
    if (!customerName || !phoneNumber || !email || !deliveryAddress) {
      return NextResponse.json(
        { error: "Missing required customer or delivery fields" },
        { status: 400 }
      );
    }

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return NextResponse.json(
        { error: "Order must contain at least one item" },
        { status: 400 }
      );
    }

    if (!district || !NEPAL_DISTRICTS.includes(String(district))) {
      return NextResponse.json({ error: "Please select a valid district" }, { status: 400 });
    }
    const settings = await prisma.settings.findFirst();
    const rate = getDistrictRate(settings?.districtCharges, String(district));
    if (!rate.enabled) {
      return NextResponse.json({ error: `Delivery is not available in ${district}` }, { status: 400 });
    }
    const deliveryArea = isInsideValleyDistrict(String(district)) ? "inside_valley" : "outside_valley";
    const codAllowed = rate.cod;
    const deliveryCharge = rate.charge;
    const subtotal = orderItems.reduce(
      (sum: number, i: any) => sum + Number(i.productPrice) * Number(i.productQuantity),
      0
    );
    const total = subtotal + deliveryCharge;

    if (!codAllowed && paymentMethod === "cash_on_delivery") {
      return NextResponse.json(
        { error: "Cash on delivery is not available for this district. Please choose Fonepay." },
        { status: 400 }
      );
    }

    // Fonepay orders must carry a payment session that Fonepay confirms as paid, for exactly this total.
    let paymentRef: string | null = null;
    if (paymentMethod === "fonepay") {
      if (!(await isFonepayEnabled())) {
        return NextResponse.json({ error: "Fonepay payments are currently disabled" }, { status: 403 });
      }
      const token = readPaymentToken(paymentToken);
      if (!token || Math.abs(token.amount - Number(total)) > 0.01) {
        return NextResponse.json({ error: "Invalid payment session for this order" }, { status: 402 });
      }
      if (!(await isFonepayPaid(token.prn))) {
        return NextResponse.json({ error: "Payment not confirmed by Fonepay yet" }, { status: 402 });
      }
      if (await prisma.order.findUnique({ where: { paymentRef: token.prn }, select: { id: true } })) {
        return NextResponse.json({ error: "This payment was already used for an order" }, { status: 409 });
      }
      paymentRef = token.prn;
    }

    // Clean orderItems to ensure no images are stored, as requested by the user
    const cleanedOrderItems = orderItems.map((item: any) => ({
      productId: item.productId,
      productName: item.productName,
      productPrice: Number(item.productPrice),
      productQuantity: Number(item.productQuantity),
      selectedColor: item.selectedColor?.name || item.selectedColor || undefined,
    }));

    // Generate unique 6-character order ID
    const uniqueOrderId = await generateUniqueOrderId();

    const order = await prisma.order.create({
      data: {
        orderId: uniqueOrderId,
        customerName: customerName.trim(),
        phoneNumber: phoneNumber.trim(),
        email: email.trim().toLowerCase(),
        deliveryAddress: deliveryAddress.trim(),
        deliveryArea,
        district: String(district).trim(),
        specialRequest: specialRequest ? specialRequest.trim() : null,
        paymentMethod,
        paymentRef,
        orderStatus: "processing",
        orderItems: cleanedOrderItems,
        subtotal,
        deliveryCharge,
        total,
      },
    });

    // Email is best-effort: the order is already saved.
    try {
      await sendOrderConfirmation({
        orderId: order.orderId,
        customerName: order.customerName,
        email: order.email,
        paymentMethod: order.paymentMethod,
        deliveryAddress: order.deliveryAddress,
        orderItems: cleanedOrderItems,
        subtotal: Number(order.subtotal),
        deliveryCharge: Number(order.deliveryCharge),
        total: Number(order.total),
      });
    } catch (mailError) {
      console.error("Order confirmation email failed", mailError);
    }

    return NextResponse.json({
      success: true,
      orderId: order.orderId,
      order: {
        id: order.id,
        orderId: order.orderId,
        customerName: order.customerName,
        email: order.email,
        total: Number(order.total),
        orderStatus: order.orderStatus,
        createdAt: order.createdAt,
      },
    });
  } catch (error: any) {
    console.error("Order creation failed:", error);
    return NextResponse.json(
      { error: "Failed to place order", details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    const orders = await prisma.order.findMany({
      where: email ? { email: email.toLowerCase() } : undefined,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to retrieve orders", details: error.message },
      { status: 500 }
    );
  }
}
