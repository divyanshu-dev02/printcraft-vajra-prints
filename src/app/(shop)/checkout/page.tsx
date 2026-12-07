"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/useCartStore";
import { useMounted } from "@/hooks/useMounted";
import {
  ShieldCheck,
  Check,
} from "@/components/ui/icons";

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
  };
}

interface RazorpayInstance {
  on: (event: "payment.failed", handler: (resp: RazorpayFailureResponse) => void) => void;
  open: () => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpaySuccessResponse) => Promise<void>;
  modal: {
    ondismiss: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function createSimulatedPaymentId(): string {
  return `pay_sim_${Date.now()}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, getTax, getShipping, getTotal, clearCart } = useCartStore();

  const mounted = useMounted();
  const redirectingToOrder = useRef(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Customer & Shipping state
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [proofConsent, setProofConsent] = useState(false);
  const demoCheckout = process.env.NODE_ENV === "development";

  useEffect(() => {
    if (mounted && items.length === 0 && !redirectingToOrder.current) {
      router.replace("/cart");
    }
  }, [mounted, items.length, router]);

  if (!mounted || items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FDFBF7]">
        <div className="w-10 h-10 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const subtotal = getSubtotal();
  const tax = getTax();
  const shipping = getShipping();
  const total = getTotal();

  const handlePayWithRazorpay = async (simulateDirect = false) => {
    setErrorMessage(null);
    if (!customerName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim()) ||
        !/^(?:91)?[6-9]\d{9}$/.test(customerPhone.replace(/[^\d]/g, "")) ||
        !line1.trim() || !city.trim() || !state.trim() || !/^[1-9]\d{5}$/.test(postalCode)) {
      setErrorMessage("Enter a name, valid email and Indian mobile number, complete address, and six-digit PIN code.");
      return;
    }
    setLoading(true);

    try {
      // 1. Create order on server
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: {
            line1,
            line2,
            city,
            state,
            postalCode,
            country: "India",
          },
          items,
          subtotal,
          taxAmount: tax,
          shippingFee: shipping,
          totalAmount: total,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to initialize order.");
      }

      const { orderNumber, razorpayOrderId } = data;


      // 2. If simulated or test mode without popup
      if (simulateDirect && data.mockMode) {
        const verifyRes = await fetch("/api/checkout/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber,
            razorpayOrderId,
            razorpayPaymentId: createSimulatedPaymentId(),
            razorpaySignature: "simulated_success_signature",
          }),
        });

        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          redirectingToOrder.current = true;
          clearCart();
          router.replace(`/orders/${orderNumber}`);
          return;
        }
        throw new Error(verifyData.error || "Simulated payment verification failed.");
      }

      if (data.mockMode) throw new Error("Use the simulated checkout button for this demo order.");

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => {
            script.remove();
            reject(new Error("Could not load Razorpay Checkout."));
          };
          document.head.appendChild(script);
        });
      }
      const RazorpayCtor = window.Razorpay;
      const paymentKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!RazorpayCtor || !paymentKey) throw new Error("Razorpay Checkout is unavailable.");

      // 3. Launch Official Razorpay Modal
      const options = {
        key: paymentKey,
        amount: data.amount,
        currency: data.currency,
        name: "PrintCraft - Vajra Prints",
        description: `Print Order ${orderNumber} (Vajra Prints)`,
        image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=200&q=80",
        order_id: razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: {
          color: "#12161A",
        },
        handler: async function (response: RazorpaySuccessResponse) {
          try {
            const verifyRes = await fetch("/api/checkout/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderNumber,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              redirectingToOrder.current = true;
              clearCart();
              router.replace(`/orders/${orderNumber}`);
            } else {
              setErrorMessage("Payment verification failed. Please contact atelier desk.");
            }
          } catch (err: unknown) {
            setErrorMessage(err instanceof Error ? err.message : "Payment verification failed.");
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const rzp = new RazorpayCtor(options);
      rzp.on("payment.failed", function (resp: RazorpayFailureResponse) {
        setErrorMessage(resp.error?.description || "Payment was declined.");
        setLoading(false);
      });
      rzp.open();
    } catch (err: unknown) {
      console.error("Checkout process error:", err);
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong during checkout.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="max-w-3xl mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#12161A]/5 border border-[#12161A]/10 text-xs font-semibold uppercase tracking-wider text-[#12161A] mb-3">
          <ShieldCheck size={14} className="text-[#D4AF37]" />
          <span>India Grounded Prepress Checkout</span>
        </div>
        <h1 className="text-4xl font-serif font-bold text-[#12161A] tracking-tight">
          Shipping & Razorpay Payment
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Contacts */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E8E2D5] shadow-sm space-y-4">
            <h2 className="font-serif font-bold text-lg text-[#12161A] border-b border-[#E8E2D5] pb-2">
              1. Customer & Prepress Contact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#12161A] uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  id="checkout-name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C5] text-xs bg-[#FDFBF7]"
                />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#12161A] uppercase tracking-wider mb-1">
                  Phone (for Delivery & Proof WhatsApp) *
                </label>
                <input
                  type="tel"
                  required
                  id="checkout-phone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C5] text-xs bg-[#FDFBF7]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="checkout-email" className="block text-xs font-semibold text-[#12161A] uppercase tracking-wider mb-1">
                Email Address (Proof PDF will be delivered here) *
              </label>
              <input
                type="email"
                required
                id="checkout-email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C5] text-xs bg-[#FDFBF7]"
              />
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E8E2D5] shadow-sm space-y-4">
            <h2 className="font-serif font-bold text-lg text-[#12161A] border-b border-[#E8E2D5] pb-2">
              2. Courier Delivery Address (Shiprocket)
            </h2>
            <div>
              <label htmlFor="checkout-address-line1" className="block text-xs font-semibold text-[#12161A] uppercase tracking-wider mb-1">
                Street Address / Building Name *
              </label>
              <input
                type="text"
                required
                id="checkout-address-line1"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C5] text-xs bg-[#FDFBF7]"
              />
            </div>

            <div>
              <label htmlFor="checkout-address-line2" className="block text-xs font-semibold text-[#12161A] uppercase tracking-wider mb-1">
                Landmark / Area (Optional)
              </label>
              <input
                type="text"
                id="checkout-address-line2"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C5] text-xs bg-[#FDFBF7]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="checkout-city" className="block text-xs font-semibold text-[#12161A] uppercase tracking-wider mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  id="checkout-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C5] text-xs bg-[#FDFBF7]"
                />
              </div>

              <div>
                <label htmlFor="checkout-state" className="block text-xs font-semibold text-[#12161A] uppercase tracking-wider mb-1">
                  State *
                </label>
                <select
                  id="checkout-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-2.5 py-2.5 rounded-lg border border-[#DCD5C5] text-xs bg-[#FDFBF7]"
                >
                  <option value="">Select a state</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Delhi">Delhi NCR</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Telangana">Telangana</option>
                  <option value="West Bengal">West Bengal</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Goa">Goa</option>
                  <option value="Punjab">Punjab</option>
                </select>
              </div>

              <div>
                <label htmlFor="checkout-postal-code" className="block text-xs font-semibold text-[#12161A] uppercase tracking-wider mb-1">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  id="checkout-postal-code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C5] text-xs bg-[#FDFBF7] text-center font-mono"
                />
              </div>
            </div>
          </div>

          {/* Prepress Proofing Sign-off Acknowledgement */}
          <div className="p-4 rounded-xl bg-amber-50/70 border border-[#D4AF37]/50 space-y-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={proofConsent}
                onChange={(e) => setProofConsent(e.target.checked)}
                className="mt-0.5 accent-[#12161A]"
              />
              <span className="text-xs text-[#5A5346] leading-relaxed">
                <strong>Prepress Sign-Off Agreement:</strong> I acknowledge that a master high-res proof
                with trim crop marks will be sent for my approval prior to running physical press plates.
              </span>
            </label>
          </div>
        </div>

        {/* Right Column: Order Summary & Razorpay Trigger */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FAF7F0] p-6 sm:p-8 rounded-2xl border border-[#E5DEC9] shadow-md space-y-5">
            <h2 className="font-serif font-bold text-xl text-[#12161A] border-b border-[#E8E2D5] pb-3">
              Order Breakdown
            </h2>

            <div className="space-y-3 text-xs text-[#5A5346]">
              {items.map((it) => (
                <div key={it.id} className="flex justify-between items-start">
                  <div>
                    <span className="font-semibold text-[#12161A] block">
                      {it.quantity}x {it.productName}
                    </span>
                    <span className="text-[10px] text-[#8C8270]">
                      {it.category.replace("_", " ")}
                    </span>
                  </div>
                  <span className="font-mono font-medium text-[#12161A]">
                    ₹{it.totalPrice.toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E8E2D5] space-y-2 text-xs text-[#5A5346]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%):</span>
                <span>₹{tax.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span>Courier Logistics:</span>
                <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E8E2D5] flex items-baseline justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#8C8270] block">
                  Total Payable (INR)
                </span>
                <span className="text-3xl font-serif font-bold text-[#12161A]">
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>
              <span className="text-xs text-emerald-700 font-semibold">
                All Taxes & Logistics Included
              </span>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {errorMessage}
              </div>
            )}

            {demoCheckout ? (
              <button
                type="button"
                onClick={() => handlePayWithRazorpay(true)}
                disabled={loading || !proofConsent}
                className="w-full py-2.5 px-4 bg-emerald-700 text-white font-semibold text-xs rounded-lg hover:bg-emerald-800 transition flex items-center justify-center gap-2"
              >
                <Check size={14} />
                <span>Simulate Instant UPI / Razorpay Success (Dev Mode)</span>
              </button>
            ) : (
              <p role="status" className="text-sm text-[#5A5346]">
                Online checkout is currently unavailable. Contact Vajra Prints to place an order.
              </p>
            )}

            {/* Indian Payment Badges */}
            <div className="pt-4 border-t border-[#E8E2D5] text-center space-y-2">
              <span className="text-[10px] text-[#8C8270] uppercase tracking-wider font-semibold block">
                Supported Indian Payment Channels:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#5A5346] font-medium">
                <span className="px-2 py-0.5 rounded bg-white border border-[#E8E2D5]">UPI (GPay / PhonePe / Paytm)</span>
                <span className="px-2 py-0.5 rounded bg-white border border-[#E8E2D5]">Debit & Credit Cards</span>
                <span className="px-2 py-0.5 rounded bg-white border border-[#E8E2D5]">Netbanking (50+ Banks)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

