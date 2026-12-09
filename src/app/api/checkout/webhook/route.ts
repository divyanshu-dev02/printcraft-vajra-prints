import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { getOrderByRazorpayOrderId, updateOrderStatus } from "@/lib/orderStore";
import { finalizeOrderPayment } from "@/lib/orderPayment";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        method?: string;
        vpa?: string | null;
        error_description?: string | null;
      };
    };
    order?: {
      entity?: {
        id?: string;
      };
    };
  };
}

export async function POST(req: Request) {
  try {
    if (!process.env.RAZORPAY_WEBHOOK_SECRET?.trim()) {
      return NextResponse.json(
        { error: "Razorpay webhook secret is not configured." },
        { status: 503 }
      );
    }

    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const eventData = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const eventName = eventData.event || "";
    const paymentEntity = eventData.payload?.payment?.entity;
    const orderEntity = eventData.payload?.order?.entity;

    const razorpayOrderId =
      paymentEntity?.order_id || orderEntity?.id || "";
    if (!razorpayOrderId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const order = await getOrderByRazorpayOrderId(razorpayOrderId);
    if (!order) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (eventName === "payment.captured" || eventName === "order.paid") {
      const paymentId = paymentEntity?.id || order.razorpayPaymentId || "";
      if (!paymentId) {
        return NextResponse.json({ received: true, ignored: true });
      }

      const methodLabel = paymentEntity?.method
        ? `Razorpay (${paymentEntity.method.toUpperCase()})`
        : undefined;

      await finalizeOrderPayment({
        orderNumber: order.orderNumber,
        razorpayOrderId,
        razorpayPaymentId: paymentId,
        paymentMethodLabel: methodLabel,
      });
    } else if (eventName === "payment.failed") {
      if (order.paymentStatus !== "CAPTURED" && order.status === "PLACED") {
        await updateOrderStatus(order.orderNumber, {
          paymentStatus: "FAILED",
          razorpayPaymentId: paymentEntity?.id || order.razorpayPaymentId,
          paymentError:
            paymentEntity?.error_description || "Payment failed via webhook.",
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    console.error("Razorpay webhook processing error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
