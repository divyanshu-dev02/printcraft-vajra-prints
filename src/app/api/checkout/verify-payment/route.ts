import { NextResponse } from "next/server";
import {
  fetchAndEnsureCapturedPayment,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "@/lib/razorpay";
import { getOrderByNumber, updateOrderStatus } from "@/lib/orderStore";
import { finalizeOrderPayment } from "@/lib/orderPayment";

interface VerifyPaymentBody {
  orderNumber?: unknown;
  razorpayOrderId?: unknown;
  razorpayPaymentId?: unknown;
  razorpaySignature?: unknown;
}

export async function POST(req: Request) {
  try {
    let body: VerifyPaymentBody;
    try {
      body = (await req.json()) as VerifyPaymentBody;
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON verification payload." },
        { status: 400 }
      );
    }

    const orderNumber =
      typeof body.orderNumber === "string" ? body.orderNumber.trim() : "";
    const razorpayOrderId =
      typeof body.razorpayOrderId === "string" ? body.razorpayOrderId.trim() : "";
    const rawPaymentId =
      typeof body.razorpayPaymentId === "string"
        ? body.razorpayPaymentId.trim()
        : "";
    const rawSignature =
      typeof body.razorpaySignature === "string"
        ? body.razorpaySignature.trim()
        : "";

        if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Razorpay is not configured." },
        { status: 503 }
      );
    }

    if (!orderNumber || !razorpayOrderId) {
      return NextResponse.json(
        { error: "Missing required order or Razorpay order identifier." },
        { status: 400 }
      );
    }

    if (!rawPaymentId || !rawSignature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment ID or cryptographic signature." },
        { status: 400 }
      );
    }

        const razorpayPaymentId = rawPaymentId;
    const razorpaySignature = rawSignature;

    const existingOrder = await getOrderByNumber(orderNumber);
    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (
      existingOrder.razorpayOrderId &&
      existingOrder.razorpayOrderId !== razorpayOrderId
    ) {
      return NextResponse.json(
        { error: "Razorpay order ID does not match this order." },
        { status: 400 }
      );
    }

    if (
      existingOrder.paymentStatus === "CAPTURED" &&
      existingOrder.status !== "PLACED"
    ) {
      return NextResponse.json({
        success: true,
        orderNumber: existingOrder.orderNumber,
        status: existingOrder.status,
        paymentStatus: existingOrder.paymentStatus,
        paymentId: existingOrder.paymentId,
        paymentMethod: existingOrder.paymentMethod,
        alreadyVerified: true,
      });
    }

    const isSignatureValid = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!isSignatureValid) {
      await updateOrderStatus(orderNumber, {
        paymentStatus: "FAILED",
        paymentError: "Payment signature verification failed.",
      });
      return NextResponse.json(
        { error: "Invalid payment signature verification failed." },
        { status: 400 }
      );
    }

    const expectedAmountInPaise = Math.round(existingOrder.totalAmount * 100);
    const gatewayVerification = await fetchAndEnsureCapturedPayment({
      razorpayPaymentId,
      expectedRazorpayOrderId: razorpayOrderId,
      expectedAmountInPaise,
    });

    if (!gatewayVerification.verified) {
      const errorMsg =
        gatewayVerification.error || "Payment could not be verified with Razorpay.";
      await updateOrderStatus(orderNumber, {
        paymentStatus: "FAILED",
        razorpayPaymentId,
        paymentError: errorMsg,
      });
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }

    const finalized = await finalizeOrderPayment({
      orderNumber,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      paymentMethodLabel: gatewayVerification.paymentMethodLabel,
    });

    if (!finalized.ok || !finalized.order) {
      return NextResponse.json(
        { error: finalized.error || "Failed to finalize paid order." },
        { status: finalized.statusCode }
      );
    }

    return NextResponse.json({
      success: true,
      orderNumber: finalized.order.orderNumber,
      status: finalized.order.status,
      paymentStatus: finalized.order.paymentStatus,
      paymentId: finalized.order.paymentId,
      paymentMethod: finalized.order.paymentMethod,
      alreadyVerified: Boolean(finalized.alreadyVerified),
    });
  } catch (err: unknown) {
    console.error("Payment verification error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to verify payment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
