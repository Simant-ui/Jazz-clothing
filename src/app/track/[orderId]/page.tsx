import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { OrderDetailView, OrderDetail } from "@/components/OrderDetailView";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ success?: string }>;
}

export default async function OrderTrackDetailPage({ params, searchParams }: PageProps) {
  const { orderId } = await params;
  const { success } = await searchParams;

  const order = await prisma.order.findUnique({
    where: { orderId: orderId.trim().toUpperCase() },
  });

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-serif font-bold text-stone-900">Order Not Found</h1>
        <p className="text-sm text-stone-500">
          We could not locate an order matching ID <span className="font-mono font-bold text-pink-600">{orderId}</span>. Please verify your 6-character order code and try again.
        </p>
        <div className="pt-4">
          <Link
            href="/track"
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-pink-600 text-white font-medium text-xs hover:bg-pink-700 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Search Another Order
          </Link>
        </div>
      </div>
    );
  }

  const orderData: OrderDetail = {
    id: order.id,
    orderId: order.orderId,
    customerName: order.customerName,
    phoneNumber: order.phoneNumber,
    email: order.email,
    deliveryAddress: order.deliveryAddress,
    deliveryArea: order.deliveryArea,
    specialRequest: order.specialRequest,
    paymentMethod: order.paymentMethod,
    orderStatus: order.orderStatus,
    orderItems: (order.orderItems as any) || [],
    subtotal: Number(order.subtotal),
    deliveryCharge: Number(order.deliveryCharge),
    total: Number(order.total),
    createdAt: order.createdAt.toISOString(),
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        href="/track"
        className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:text-pink-700 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Tracker Search
      </Link>

      <OrderDetailView order={orderData} isNewSuccess={success === "true"} />
    </div>
  );
}
