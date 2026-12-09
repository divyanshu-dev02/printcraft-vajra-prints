import { NextResponse } from "next/server";
import { getOrderByNumber, updateOrderStatus } from "@/lib/orderStore";

interface PaymentFailedBody {
  orderNumber?: unknown;
  razorpayOrderId?: unknown;
  razorpayPaymentId?: unknown;
  errorDescription?: unknown;
  errorReason?: unknown;
  errorCode?: unknown;
}

export async function POST(req: Request) {
  try {
    let body: PaymentFailedBody;
    try {
      body = (await req.json()) as PaymentFailedBody;
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const orderNumber =
      typeof body.orderNumber === "string" ? body.orderNumber.trim() : "";
    const razorpayOrderId =
      typeof body.razorpayOrderId === "string" ? body.razorpayOrderId.trim() : "";

    if (!orderNumber || !razorpayOrderId) {
      return NextResponse.json(
        { error: "Missing orderNumber or razorpayOrderId." },
        { status: 400 }
      );
    }

    const existingOrder = await getOrderByNumber(orderNumber);
    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (
      existingOrder.razorpayOrderId &&
      existingOrder.razorpayOrderId !== razorpayOrderId
    ) {
      return NextResponse.json(
        { error: "Razorpay order ID mismatch." },
        { status: 400 }
      );
    }

    // Do not downgrade an order that was already captured/paid
    if (
      existingOrder.paymentStatus === "CAPTURED" ||
      existingOrder.status !== "PLACED"
    ) {
      return NextResponse.json({
        success: true,
        ignored: true,
        status: existingOrder.status,
      });
    }

    const reasonParts = [
      typeof body.errorDescription === "string" ? body.errorDescription.trim() : "",
      typeof body.errorReason === "string" ? body.errorReason.trim() : "",
      typeof body.errorCode === "string" ? body.errorCode.trim() : "",
    ].filter(Boolean);

    const paymentError =
      reasonParts[0] || "Razorpay payment attempt failed or was declined.";

    const razorpayPaymentId =
      typeof body.razorpayPaymentId === "string" && body.razorpayPaymentId.trim()
        ? body.razorpayPaymentId.trim()
        : existingOrder.razorpayPaymentId;

    await updateOrderStatus(orderNumber, {
      paymentStatus: "FAILED",
      razorpayPaymentId,
      paymentError,
    });

    return NextResponse.json({
      success: true,
      orderNumber,
      paymentStatus: "FAILED",
    });
  } catch (err: unknown) {
    console.error("Failed-payment recording error:", err);
    return NextResponse.json(
      { error: "Unable to record payment failure." },
      { status: 500 }
    );
  }
}
