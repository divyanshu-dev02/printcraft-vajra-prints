import { blockLiveDemoCommerce } from "@/lib/demo-commerce";
import { NextResponse } from "next/server";
import { getOrderByNumber } from "@/lib/orderStore";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const unavailable = blockLiveDemoCommerce();
  if (unavailable) return unavailable;

  const { orderNumber } = await params;
  const order = getOrderByNumber(orderNumber);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, order });
}

