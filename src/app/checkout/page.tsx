"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import {
  ShoppingBag,
  Truck,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  AlertCircle,
  QrCode,
  Banknote,
  RotateCcw,
  X,
  Loader2,
  Sparkles,
  Plus,
  Minus,
  Trash2,
} from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { useToast } from "@/components/Toast";

export default function CheckoutPage() {
  const toast = useToast();
  const { cart, subtotal, clearCart, updateQuantity, removeFromCart } = useCart();
  const router = useRouter();

  // Delivery settings state
  const [deliveryRates, setDeliveryRates] = useState({
    insideValley: 100,
    outsideValley: 200,
  });

  // Form state
  const [formData, setFormData] = useState({
    customerName: "",
    phoneNumber: "",
    email: "",
    deliveryAddress: "",
    deliveryArea: "inside_valley" as "inside_valley" | "outside_valley",
    specialRequest: "",
    paymentMethod: "fonepay" as "fonepay" | "cash_on_delivery",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fonepay Dynamic QR Modal State
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrString, setQrString] = useState("");
  const [paymentToken, setPaymentToken] = useState("");
  const socketRef = useRef<WebSocket | null>(null);
  const orderPlacedRef = useRef(false);
  const [qrAmount, setQrAmount] = useState(0);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [qrError, setQrError] = useState("");

  const [fonepayEnabled, setFonepayEnabled] = useState(true);

  // Fetch store delivery charges
  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.fonepayEnabled === false) {
          setFonepayEnabled(false);
          setFormData((f) => ({ ...f, paymentMethod: "cash_on_delivery" }));
        }
        if (data.insideValleyDeliveryCharge && data.outsideValleyDeliveryCharge) {
          setDeliveryRates({
            insideValley: Number(data.insideValleyDeliveryCharge),
            outsideValley: Number(data.outsideValleyDeliveryCharge),
          });
        }
      })
      .catch((err) => console.error("Error fetching settings:", err));
  }, []);

  const deliveryFee =
    formData.deliveryArea === "inside_valley"
      ? deliveryRates.insideValley
      : deliveryRates.outsideValley;

  const grandTotal = subtotal + deliveryFee;

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.customerName.trim()) newErrors.customerName = "Full name is required";
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (formData.phoneNumber.replace(/\D/g, "").length < 10) {
      newErrors.phoneNumber = "Enter a valid 10-digit mobile number";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }
    if (!formData.deliveryAddress.trim()) {
      newErrors.deliveryAddress = "Delivery address is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (cart.length === 0) return;

    if (formData.paymentMethod === "fonepay") {
      // Initiate Fonepay dynamic QR
      setIsSubmitting(true);
      setQrError("");
      try {
        const res = await fetch("/api/payment/fonepay/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: grandTotal,
            remarks: `DaisyHub-${formData.customerName.slice(0, 10)}`,
          }),
        });
        const data = await res.json();
        if (data.success && data.qrString) {
          orderPlacedRef.current = false;
          setPaymentVerified(false);
          setQrString(data.qrString);
          setPaymentToken(data.paymentToken);
          setQrAmount(grandTotal);
          setShowQrModal(true);

          // Listen to Fonepay's websocket; any status change triggers a backend verification.
          if (data.websocketUrl) {
            connectWebSocket(data.websocketUrl, data.paymentToken);
          }
        } else {
          setQrError(data.error || "Failed to generate QR. Please try Cash on Delivery.");
        }
      } catch (err: any) {
        setQrError(err.message || "Network error generating QR.");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Direct Cash on Delivery placement
      submitOrderToDatabase();
    }
  };

  const closeSocket = useCallback(() => {
    socketRef.current?.close();
    socketRef.current = null;
  }, []);

  useEffect(() => closeSocket, [closeSocket]);

  const closeQrModal = () => {
    closeSocket();
    setShowQrModal(false);
  };

  // Backend asks Fonepay whether the PRN is paid; if so, place the order.
  const verifyPayment = async (token: string) => {
    if (orderPlacedRef.current) return;
    setIsCheckingPayment(true);
    setQrError("");
    try {
      const res = await fetch("/api/payment/fonepay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentToken: token }),
      });
      const data = await res.json();
      if (data.success && data.paymentStatus === "success") {
        if (orderPlacedRef.current) return;
        orderPlacedRef.current = true;
        closeSocket();
        setPaymentVerified(true);
        submitOrderToDatabase(token);
      } else if (!res.ok) {
        setQrError(data.error || "Verification failed. Please try again.");
      } else {
        setQrError("Payment not detected yet. If you have paid, wait a few seconds and press Check Status again.");
      }
    } catch {
      setQrError("Verification request failed. Please press Check Status again.");
    } finally {
      setIsCheckingPayment(false);
    }
  };

  const connectWebSocket = (wsUrl: string, token: string) => {
    closeSocket();
    try {
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;
      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          const status =
            typeof msg.transactionStatus === "string" ? JSON.parse(msg.transactionStatus) : msg;
          const paid =
            status.paymentSuccess === true ||
            String(status.status ?? "").toLowerCase() === "success" ||
            status.paymentStatus === "SUCCESS";
          // Don't trust the socket alone: the backend re-verifies with Fonepay.
          if (paid) verifyPayment(token);
        } catch (e) {
          console.error("Socket message parse error", e);
        }
      };
      socket.onerror = () => console.warn("Fonepay websocket error; use Check Status instead");
    } catch (e) {
      console.warn("WebSocket failed to connect; use Check Status instead", e);
    }
  };

  const handleVerifyPaymentStatus = () => verifyPayment(paymentToken);

  const submitOrderToDatabase = async (token?: string) => {
    setIsSubmitting(true);
    try {
      const orderPayload = {
        customerName: formData.customerName,
        phoneNumber: formData.phoneNumber,
        email: formData.email,
        deliveryAddress: formData.deliveryAddress,
        deliveryArea: formData.deliveryArea,
        specialRequest: formData.specialRequest,
        paymentMethod: formData.paymentMethod,
        paymentToken: token,
        subtotal,
        deliveryCharge: deliveryFee,
        total: grandTotal,
        orderItems: cart.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          productPrice: item.productPrice,
          productQuantity: item.productQuantity,
          selectedColor: item.selectedColor?.name,
        })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (data.success && data.orderId) {
        clearCart();
        router.push(`/track/${data.orderId}?success=true`);
      } else {
        orderPlacedRef.current = false;
        setPaymentVerified(false);
        toast.error(data.error || "Order submission failed. Please try again.");
      }
    } catch (error: any) {
      orderPlacedRef.current = false;
      setPaymentVerified(false);
      toast.error("Failed to submit order. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-pink-50 text-pink-400 flex items-center justify-center mx-auto mb-4 border border-pink-100">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-stone-900">Your bag is empty</h1>
        <p className="text-sm text-stone-500 mt-2 max-w-sm mx-auto">
          Add some lovely dresses or co-ords to your bag before proceeding to checkout.
        </p>
        <Link
          href="/"
          className="inline-block mt-6 px-8 py-3 rounded-full bg-pink-600 hover:bg-pink-700 text-white font-medium text-sm shadow-md transition"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mb-8 space-y-4">
        <Breadcrumb
          items={[
            { label: "Products", href: "/products" },
            { label: "Checkout" },
          ]}
        />
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-pink-600">
            Secure Checkout
          </span>
          <h1 className="text-3xl font-serif font-bold text-stone-900 mt-1">
            Complete Your Order
          </h1>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Customer & Delivery Form */}
          <div className="lg:col-span-7 space-y-8">
            {/* Contact Details Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-pink-100 shadow-sm space-y-6">
              <h2 className="text-lg font-serif font-bold text-stone-900 pb-2 border-b border-pink-50 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <span>Contact & Customer Information</span>
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.customerName}
                    onChange={(e) =>
                      setFormData({ ...formData, customerName: e.target.value })
                    }
                    placeholder="e.g. Aayushma Shrestha"
                    className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition ${
                      errors.customerName
                        ? "border-red-400 focus:ring-2 focus:ring-red-200 bg-red-50/20"
                        : "border-pink-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-xs text-red-500 mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, phoneNumber: e.target.value })
                      }
                      placeholder="98XXXXXXXX"
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition ${
                        errors.phoneNumber
                          ? "border-red-400 focus:ring-2 focus:ring-red-200 bg-red-50/20"
                          : "border-pink-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
                      }`}
                    />
                    {errors.phoneNumber && (
                      <p className="text-xs text-red-500 mt-1">{errors.phoneNumber}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Email Address * (For order receipts)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="name@example.com"
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition ${
                        errors.email
                          ? "border-red-400 focus:ring-2 focus:ring-red-200 bg-red-50/20"
                          : "border-pink-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
                      }`}
                    />
                    {errors.email && (
                      <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Address Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-pink-100 shadow-sm space-y-6">
              <h2 className="text-lg font-serif font-bold text-stone-900 pb-2 border-b border-pink-50 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <span>Delivery Location & Zone</span>
              </h2>

              {/* Delivery Zone Selection */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-stone-700">
                  Select Delivery Zone:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label
                    className={`p-4 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                      formData.deliveryArea === "inside_valley"
                        ? "border-pink-500 bg-pink-50/50 shadow-xs"
                        : "border-stone-200 hover:border-pink-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="deliveryArea"
                        value="inside_valley"
                        checked={formData.deliveryArea === "inside_valley"}
                        onChange={() =>
                          setFormData({ ...formData, deliveryArea: "inside_valley" })
                        }
                        className="text-pink-600 focus:ring-pink-500 w-4 h-4 shrink-0"
                      />
                      <div className="font-semibold text-sm text-stone-800">
                        Inside Kathmandu Valley
                      </div>
                    </div>
                    <span className="font-bold text-sm text-pink-600 shrink-0 ml-2">
                      Rs. {deliveryRates.insideValley}
                    </span>
                  </label>

                  <label
                    className={`p-4 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                      formData.deliveryArea === "outside_valley"
                        ? "border-pink-500 bg-pink-50/50 shadow-xs"
                        : "border-stone-200 hover:border-pink-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="deliveryArea"
                        value="outside_valley"
                        checked={formData.deliveryArea === "outside_valley"}
                        onChange={() =>
                          setFormData({ ...formData, deliveryArea: "outside_valley" })
                        }
                        className="text-pink-600 focus:ring-pink-500 w-4 h-4 shrink-0"
                      />
                      <div className="font-semibold text-sm text-stone-800">
                        Outside Kathmandu Valley (Overall Nepal)
                      </div>
                    </div>
                    <span className="font-bold text-sm text-pink-600 shrink-0 ml-2">
                      Rs. {deliveryRates.outsideValley}
                    </span>
                  </label>
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Address *
                </label>
                <input
                  type="text"
                  value={formData.deliveryAddress}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryAddress: e.target.value })
                  }
                  placeholder="e.g. Ward 4, Baluwatar, Near Embassy, House #12"
                  className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition ${
                    errors.deliveryAddress
                      ? "border-red-400 focus:ring-2 focus:ring-red-200 bg-red-50/20"
                      : "border-pink-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
                  }`}
                />
                {errors.deliveryAddress && (
                  <p className="text-xs text-red-500 mt-1">{errors.deliveryAddress}</p>
                )}
              </div>

              {/* Special Request / Description */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Special Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={formData.specialRequest}
                  onChange={(e) =>
                    setFormData({ ...formData, specialRequest: e.target.value })
                  }
                  placeholder="e.g. Please deliver after 2 PM or call before arrival"
                  className="w-full px-4 py-3 rounded-xl border border-pink-200 text-sm focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition"
                />
              </div>
            </div>

            {/* Payment Method Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-pink-100 shadow-sm space-y-6">
              <h2 className="text-lg font-serif font-bold text-stone-900 pb-2 border-b border-pink-50 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <span>Payment Method</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Fonepay Option */}
                {fonepayEnabled && (
                <label
                  className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 cursor-pointer transition-all ${
                    formData.paymentMethod === "fonepay"
                      ? "border-pink-500 bg-pink-50/50 shadow-xs"
                      : "border-stone-200 hover:border-pink-200 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="fonepay"
                    checked={formData.paymentMethod === "fonepay"}
                    onChange={() =>
                      setFormData({ ...formData, paymentMethod: "fonepay" })
                    }
                    className="text-pink-600 focus:ring-pink-500 w-4 h-4 shrink-0"
                  />
                  <div className="flex items-center">
                    <img
                      src="/fonepaylogo.png"
                      alt="Fonepay"
                      className="h-8 max-w-[130px] object-contain"
                    />
                  </div>
                </label>
                )}

                {/* Cash on Delivery Option */}
                <label
                  className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 cursor-pointer transition-all ${
                    formData.paymentMethod === "cash_on_delivery"
                      ? "border-pink-500 bg-pink-50/50 shadow-xs"
                      : "border-stone-200 hover:border-pink-200 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash_on_delivery"
                    checked={formData.paymentMethod === "cash_on_delivery"}
                    onChange={() =>
                      setFormData({ ...formData, paymentMethod: "cash_on_delivery" })
                    }
                    className="text-pink-600 focus:ring-pink-500 w-4 h-4 shrink-0"
                  />
                  <div className="flex items-center gap-2 font-bold text-sm text-stone-900">
                    <Banknote className="w-5 h-5 text-pink-600 shrink-0" />
                    <span>Cash on Delivery</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Order Items Summary & Checkout Button */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-pink-100 shadow-md space-y-6">
              <h2 className="text-lg font-serif font-bold text-stone-900 pb-3 border-b border-pink-100 flex items-center justify-between">
                <span>Order Summary</span>
                <span className="text-xs font-semibold text-pink-600 bg-pink-50 px-2.5 py-1 rounded-full">
                  {cart.length} {cart.length === 1 ? "design" : "designs"}
                </span>
              </h2>

              {/* Items List */}
              <div className="divide-y divide-pink-50 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.selectedColor?.name}`}
                    className="py-3.5 flex items-center gap-3.5"
                  >
                    <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-pink-50 shrink-0 border border-pink-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-pink-300">
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                      )}
                      <span className="absolute bottom-0 right-0 bg-stone-900 text-white text-[10px] px-1 rounded-tl font-bold">
                        x{item.productQuantity}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="text-xs font-semibold text-stone-900 truncate">
                          {item.productName}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.selectedColor?.name)}
                          className="p-1 text-stone-400 hover:text-red-500 transition rounded"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.selectedColor && (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-stone-300"
                            style={{ backgroundColor: item.selectedColor.colorCode }}
                          />
                          <span className="text-[11px] text-stone-500">
                            {item.selectedColor.name}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center border border-pink-200 rounded-lg bg-white shadow-2xs">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.productQuantity - 1,
                                item.selectedColor?.name
                              )
                            }
                            className="p-1 text-stone-500 hover:text-pink-600 hover:bg-pink-50 rounded transition"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold text-stone-800 min-w-5 text-center">
                            {item.productQuantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.productQuantity + 1,
                                item.selectedColor?.name
                              )
                            }
                            className="p-1 text-stone-500 hover:text-pink-600 hover:bg-pink-50 rounded transition"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-xs font-bold text-pink-600">
                          Rs. {(item.productPrice * item.productQuantity).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculations */}
              <div className="border-t border-pink-100 pt-4 space-y-2 text-sm text-stone-600">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-stone-900">
                    Rs. {subtotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1">
                    <span>Delivery Charge</span>
                    <span className="text-[10px] text-pink-600 font-semibold uppercase">
                      ({formData.deliveryArea === "inside_valley" ? "Inside Valley" : "Outside Valley"})
                    </span>
                  </div>
                  <span className="font-semibold text-stone-900">
                    Rs. {deliveryFee.toLocaleString()}
                  </span>
                </div>

                <div className="border-t border-pink-200/80 pt-3 flex justify-between items-baseline text-base font-bold text-stone-900">
                  <span>Grand Total</span>
                  <span className="text-xl text-pink-600">
                    Rs. {grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white font-semibold text-sm shadow-xl shadow-pink-200 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Order...</span>
                  </>
                ) : formData.paymentMethod === "fonepay" ? (
                  <>
                    <QrCode className="w-4 h-4" />
                    <span>Proceed to Fonepay Payment</span>
                  </>
                ) : (
                  <>
                    <span>Confirm Cash on Delivery Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-[11px] text-stone-400 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Safe 256-bit SSL encrypted checkout</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Fonepay Dynamic QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
          <div className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-pink-200 space-y-6 text-center transform transition-all animate-in fade-in zoom-in-95">
            {/* Close modal */}
            <button
              onClick={closeQrModal}
              className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-pink-50 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div>
              <div className="w-12 h-12 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center mx-auto mb-3">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-serif font-bold text-stone-900">
                Scan to Pay with Fonepay
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Open eSewa, mobile banking, or any wallet to scan this dynamic QR
              </p>
            </div>

            {/* Amount */}
            <div className="py-2.5 px-4 rounded-xl bg-pink-50 text-pink-700 font-bold text-lg inline-block border border-pink-200">
              Pay Exact Amount: Rs. {qrAmount.toLocaleString()}
            </div>

            {/* QR Code Container */}
            <div className="p-4 bg-white rounded-2xl border-2 border-dashed border-pink-300 inline-block shadow-inner">
              {qrString ? (
                <QRCodeSVG
                  value={qrString}
                  size={210}
                  level="H"
                  includeMargin={true}
                  className="mx-auto"
                />
              ) : (
                <div className="w-[210px] h-[210px] flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
                </div>
              )}
            </div>

            {/* Status Feedback */}
            {paymentVerified ? (
              <div className="flex items-center justify-center gap-2 text-sm text-emerald-600 font-bold bg-emerald-50 py-2.5 px-4 rounded-xl border border-emerald-200">
                <CheckCircle className="w-5 h-5" />
                <span>Payment Verified! Placing Order...</span>
              </div>
            ) : qrError ? (
              <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                {qrError}
              </div>
            ) : (
              <p className="text-xs text-stone-500 animate-pulse">
                Waiting for payment — this updates automatically.
              </p>
            )}

            {/* Manual Verification Button */}
            {!paymentVerified && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleVerifyPaymentStatus}
                  disabled={isCheckingPayment}
                  className="w-full py-3.5 px-6 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                >
                  {isCheckingPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying with Fonepay...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Check Status</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={closeQrModal}
                  className="w-full py-2 text-xs text-stone-500 hover:text-stone-800 transition"
                >
                  Cancel or Choose Different Method
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
