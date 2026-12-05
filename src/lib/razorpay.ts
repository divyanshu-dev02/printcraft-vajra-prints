import crypto from "crypto";

export interface CreateOrderParams {
  amountInRupees: number;
  orderNumber: string;
  customerEmail: string;
  customerPhone?: string;
  notes?: Record<string, string>;
}

export interface CreatedRazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt?: string;
  status: string;
  mockMode: boolean;
}

export interface PaymentVerificationResult {
  verified: boolean;
  status?: string;
  paymentMethodLabel?: string;
  error?: string;
}

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";

  const isPlaceholder =
    !keyId ||
    !keySecret ||
    keyId.includes("YourTestKeyId") ||
    keySecret.includes("YourTestKeySecret");

  return {
    keyId,
    keySecret,
    isConfigured: !isPlaceholder,
  };
}

export function isRazorpayConfigured(): boolean {
  return getRazorpayCredentials().isConfigured;
}

export function getPublicRazorpayKeyId(): string {
  const { keyId, isConfigured } = getRazorpayCredentials();
  if (isConfigured) {
    return keyId;
  }
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || "rzp_test_YourTestKeyId";
}

function formatPaymentMethodLabel(method?: string, vpa?: string | null): string {
  switch (method) {
    case "upi":
      return vpa ? `Razorpay (UPI - ${vpa})` : "Razorpay (UPI)";
    case "card":
      return "Razorpay (Card)";
    case "netbanking":
      return "Razorpay (Netbanking)";
    case "wallet":
      return "Razorpay (Wallet)";
    case "emi":
      return "Razorpay (EMI)";
    default:
      return method ? `Razorpay (${method})` : "Razorpay (UPI / Cards)";
  }
}

function extractRazorpayErrorMessage(err: unknown): string {
  if (err && typeof err === "object") {
    const record = err as {
      error?: { description?: string; reason?: string; code?: string };
      message?: string;
    };
    if (record.error?.description) {
      return record.error.description;
    }
    if (record.message) {
      return record.message;
    }
  }
  return "Failed to communicate with Razorpay gateway.";
}

export async function createRazorpayOrder(
  params: CreateOrderParams
): Promise<CreatedRazorpayOrder> {
  const { keyId, keySecret, isConfigured } = getRazorpayCredentials();
  const amountInPaise = Math.round(params.amountInRupees * 100);

  if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
    throw new Error("Order amount must be at least ₹1.00 (100 paise) for Razorpay checkout.");
  }

  if (!isConfigured) {
    return {
      id: `order_mock_${Date.now()}`,
      entity: "order",
      amount: amountInPaise,
      amount_paid: 0,
      amount_due: amountInPaise,
      currency: "INR",
      receipt: params.orderNumber.slice(0, 40),
      status: "created",
      mockMode: true,
    };
  }

  const sanitizedNotes: Record<string, string> = {
    customerEmail: params.customerEmail.slice(0, 256),
    orderNumber: params.orderNumber.slice(0, 256),
  };

  if (params.customerPhone) {
    sanitizedNotes.customerPhone = params.customerPhone.slice(0, 256);
  }

  if (params.notes) {
    for (const [k, v] of Object.entries(params.notes)) {
      if (Object.keys(sanitizedNotes).length >= 15) break;
      if (v) {
        sanitizedNotes[k.slice(0, 64)] = String(v).slice(0, 256);
      }
    }
  }

  try {
    const Razorpay = (await import("razorpay")).default;
    const razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: params.orderNumber.slice(0, 40),
      notes: sanitizedNotes,
    });

    return {
      id: order.id,
      entity: order.entity,
      amount: Number(order.amount),
      amount_paid: Number(order.amount_paid),
      amount_due: Number(order.amount_due),
      currency: order.currency,
      receipt: order.receipt,
      status: order.status,
      mockMode: false,
    };
  } catch (error) {
    console.error("Razorpay order creation failed:", error);
    throw new Error(extractRazorpayErrorMessage(error));
  }
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const { keySecret, isConfigured } = getRazorpayCredentials();

  if (
    !params.razorpayOrderId ||
    !params.razorpayPaymentId ||
    !params.razorpaySignature
  ) {
    return false;
  }

  // Simulated signatures are only accepted when real Razorpay keys are not configured
  if (!isConfigured) {
    return params.razorpayOrderId.startsWith("order_mock_");
  }

  if (params.razorpayOrderId.startsWith("order_mock_")) {
    return false;
  }

  try {
    const body = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(body)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const providedBuf = Buffer.from(params.razorpaySignature.trim(), "utf8");

    if (expectedBuf.length !== providedBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, providedBuf);
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
}

export async function fetchAndEnsureCapturedPayment(params: {
  razorpayPaymentId: string;
  expectedRazorpayOrderId: string;
  expectedAmountInPaise: number;
}): Promise<PaymentVerificationResult> {
  const { keyId, keySecret, isConfigured } = getRazorpayCredentials();

  if (!isConfigured) {
    return {
      verified: true,
      status: "captured",
      paymentMethodLabel: "Razorpay (Dev Simulation)",
    };
  }

  try {
    const Razorpay = (await import("razorpay")).default;
    const razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    let payment = await razorpayInstance.payments.fetch(params.razorpayPaymentId);

    if (payment.order_id && payment.order_id !== params.expectedRazorpayOrderId) {
      return {
        verified: false,
        error: "Payment belongs to a different Razorpay order.",
      };
    }

    if (Number(payment.amount) !== params.expectedAmountInPaise) {
      return {
        verified: false,
        error: "Paid amount does not match order total.",
      };
    }

    if (payment.currency !== "INR") {
      return {
        verified: false,
        error: `Unexpected payment currency: ${payment.currency}.`,
      };
    }

    if (payment.status === "authorized" && !payment.captured) {
      payment = await razorpayInstance.payments.capture(
        params.razorpayPaymentId,
        params.expectedAmountInPaise,
        "INR"
      );
    }

    if (payment.status !== "captured" && payment.status !== "authorized") {
      return {
        verified: false,
        status: payment.status,
        error:
          payment.error_description ||
          `Payment is in "${payment.status}" state and was not completed.`,
      };
    }

    return {
      verified: true,
      status: payment.status,
      paymentMethodLabel: formatPaymentMethodLabel(payment.method, payment.vpa),
    };
  } catch (error) {
    console.error("Razorpay payment fetch/capture error:", error);
    return {
      verified: false,
      error: extractRazorpayErrorMessage(error),
    };
  }
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !signature) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const providedBuf = Buffer.from(signature.trim(), "utf8");

    if (expectedBuf.length !== providedBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, providedBuf);
  } catch {
    return false;
  }
}
