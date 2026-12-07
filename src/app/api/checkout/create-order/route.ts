import { blockLiveDemoCommerce } from "@/lib/demo-commerce";
import { NextResponse } from "next/server";
import { createRazorpayOrder } from "@/lib/razorpay";
import { randomUUID } from "node:crypto";
import { paymentOrders, saveOrder } from "@/lib/orderStore";
import { OrderRecord } from "@/lib/mockData";

export async function POST(req: Request) {
  const unavailable = blockLiveDemoCommerce();
  if (unavailable) return unavailable;

  try {
    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      subtotal,
      taxAmount,
      shippingFee,
      totalAmount,
    } = body;

    if (!customerEmail || !customerName || !customerPhone || !shippingAddress?.line1 ||
        !Array.isArray(items) || !items.length || typeof totalAmount !== "number" || !Number.isFinite(totalAmount) || totalAmount <= 0) {
      return NextResponse.json(
        { error: "Missing required order parameters." },
        { status: 400 }
      );
    }

    const orderNumber = `VP-${new Date().getUTCFullYear()}-${randomUUID().replaceAll("-", "").slice(0, 18)}`;

    // Create Razorpay order
    const razorpayOrder = await createRazorpayOrder({
      amountInRupees: totalAmount,
      orderNumber,
      customerEmail,
      customerPhone,
      notes: {
        customerName,
        itemCount: String(items.length),
      },
    });

    // Save initial order in state
    const newOrder: OrderRecord = {
      id: `ord_${Date.now()}`,
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items: (items as Array<{
        productId: string;
        productName: string;
        quantity: number;
        unitPrice: number;
        totalPrice: number;
        selectedOptions?: Record<string, string>;
        designSnapshot?: { title?: string };
        laserSpecs?: { cutLengthMm: number; areaCm2: number; material: string };
      }>).map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        selectedOptions: item.selectedOptions ?? {},
        designId: item.designSnapshot?.title,
        laserSpecs: item.laserSpecs,
      })),
      subtotal,
      taxAmount,
      shippingFee,
      totalAmount,
      currency: "INR",
      status: "PLACED",
      proofStatus: "PENDING",
      courierName: "Shiprocket / BlueDart Air",
      createdAt: new Date().toISOString(),
    };

    saveOrder(newOrder);
    paymentOrders.set(orderNumber, razorpayOrder.id);

    return NextResponse.json({
      success: true,
      orderNumber,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      mockMode: Boolean((razorpayOrder as { mockMode?: boolean }).mockMode),
    });
  } catch (err: unknown) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to initiate checkout order." },
      { status: 500 }
    );
  }
}

