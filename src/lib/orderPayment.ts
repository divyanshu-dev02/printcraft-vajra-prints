import { OrderRecord } from "./mockData";
import {
  finalizeCapturedOrder,
  getOrderByNumber,
  updateOrderStatus,
} from "./orderStore";
import { sendOrderConfirmationEmail } from "./resend";
import { createShiprocketShipment } from "./shiprocket";

export interface FinalizeOrderPaymentInput {
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  paymentMethodLabel?: string;
}

export interface FinalizeOrderPaymentResult {
  ok: boolean;
  statusCode: number;
  alreadyVerified?: boolean;
  order?: OrderRecord;
  error?: string;
}

/**
 * Idempotently marks an order as paid after Razorpay verification and dispatches
 * post-payment notifications and courier booking without failing the payment on side-effect errors.
 */
export async function finalizeOrderPayment(
  input: FinalizeOrderPaymentInput
): Promise<FinalizeOrderPaymentResult> {
  const existingOrder = await getOrderByNumber(input.orderNumber);
  if (!existingOrder) {
    return {
      ok: false,
      statusCode: 404,
      error: "Order not found.",
    };
  }

  if (
    existingOrder.razorpayOrderId &&
    existingOrder.razorpayOrderId !== input.razorpayOrderId
  ) {
    return {
      ok: false,
      statusCode: 400,
      error: "Razorpay order ID does not match this order.",
    };
  }

  if (
    existingOrder.paymentStatus === "CAPTURED" &&
    existingOrder.status !== "PLACED"
  ) {
    return {
      ok: true,
      statusCode: 200,
      alreadyVerified: true,
      order: existingOrder,
    };
  }

  const { finalized, order: updatedOrder } = await finalizeCapturedOrder({
    orderNumber: input.orderNumber,
    paymentMethod: input.paymentMethodLabel || "Razorpay (UPI / Cards)",
    paymentId: input.razorpayPaymentId,
    razorpayOrderId: input.razorpayOrderId,
    razorpayPaymentId: input.razorpayPaymentId,
    razorpaySignature: input.razorpaySignature,
    paidAt: new Date().toISOString(),
  });

  if (!updatedOrder) {
    return {
      ok: false,
      statusCode: 404,
      error: "Order not found.",
    };
  }

  if (!finalized) {
    return {
      ok: true,
      statusCode: 200,
      alreadyVerified: true,
      order: updatedOrder,
    };
  }

  try {
    await sendOrderConfirmationEmail({
      orderNumber: updatedOrder.orderNumber,
      customerName: updatedOrder.customerName,
      customerEmail: updatedOrder.customerEmail,
      totalAmount: updatedOrder.totalAmount,
      itemCount: updatedOrder.items.length,
    });
  } catch (err) {
    console.warn("Order confirmation email dispatch failed:", err);
  }

  if (!updatedOrder.trackingNumber) {
    try {
      const shipmentResult = await createShiprocketShipment({
        orderId: updatedOrder.id,
        orderNumber: updatedOrder.orderNumber,
        orderDate: updatedOrder.createdAt,
        billingCustomerName: updatedOrder.customerName,
        billingAddress: updatedOrder.shippingAddress.line1,
        billingCity: updatedOrder.shippingAddress.city,
        billingPincode: updatedOrder.shippingAddress.postalCode,
        billingState: updatedOrder.shippingAddress.state,
        billingEmail: updatedOrder.customerEmail,
        billingPhone: updatedOrder.customerPhone,
        orderItems: updatedOrder.items.map((item) => ({
          name: item.productName,
          sku: item.productId,
          units: item.quantity,
          sellingPrice: item.unitPrice,
        })),
        subTotal: updatedOrder.subtotal,
      });

      if (shipmentResult && shipmentResult.awb_code) {
        await updateOrderStatus(input.orderNumber, {
          trackingNumber: shipmentResult.awb_code,
          courierName: shipmentResult.courier_name,
          trackingUrl: shipmentResult.tracking_url,
        });
      }
    } catch (err) {
      console.warn("Shiprocket shipment creation failed:", err);
    }
  }

  return {
    ok: true,
    statusCode: 200,
    alreadyVerified: false,
    order: (await getOrderByNumber(input.orderNumber)) || updatedOrder,
  };
}
