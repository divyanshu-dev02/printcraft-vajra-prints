export interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

export interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  retry?: {
    enabled?: boolean;
    max_count?: number;
  };
  handler: (response: RazorpaySuccessResponse) => void | Promise<void>;
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    backdropclose?: boolean;
  };
}

export interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: RazorpayFailureResponse) => void
  ) => void;
}

export type RazorpayConstructor = new (
  options: RazorpayCheckoutOptions
) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

let sdkLoadPromise: Promise<boolean> | null = null;

export function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }

  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise<boolean>((resolve) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT_SRC}"]`
    );

    const finish = (ok: boolean) => {
      if (!ok) {
        sdkLoadPromise = null;
      }
      resolve(ok);
    };

    const timeoutId = window.setTimeout(() => {
      finish(Boolean(window.Razorpay));
    }, 15000);

    const handleLoad = () => {
      window.clearTimeout(timeoutId);
      finish(Boolean(window.Razorpay));
    };

    const handleError = () => {
      window.clearTimeout(timeoutId);
      finish(false);
    };

    if (existingScript) {
      if (window.Razorpay) {
        window.clearTimeout(timeoutId);
        finish(true);
        return;
      }
      existingScript.addEventListener("load", handleLoad, { once: true });
      existingScript.addEventListener("error", handleError, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });
    document.body.appendChild(script);
  });

  return sdkLoadPromise;
}

export interface LaunchRazorpayPaymentParams {
  keyId: string;
  amount: number;
  currency: string;
  orderNumber: string;
  razorpayOrderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: Record<string, string>;
  mockMode?: boolean;
  onVerifying?: () => void;
  onSuccess: (orderNumber: string) => void;
  onError: (message: string) => void;
  onDismiss?: () => void;
}

export async function launchRazorpayPayment(
  params: LaunchRazorpayPaymentParams
): Promise<void> {
  const {
    keyId,
    amount,
    currency,
    orderNumber,
    razorpayOrderId,
    customerName,
    customerEmail,
    customerPhone,
    notes,
    mockMode,
    onVerifying,
    onSuccess,
    onError,
    onDismiss,
  } = params;

  if (mockMode) {
    onVerifying?.();
    const verifyRes = await fetch("/api/checkout/verify-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber,
        razorpayOrderId,
      }),
    });
    const verifyData = (await verifyRes.json()) as {
      success?: boolean;
      error?: string;
    };
    if (verifyRes.ok && verifyData.success) {
      onSuccess(orderNumber);
    } else {
      onError(verifyData.error || "Simulated payment verification failed.");
    }
    return;
  }

  const sdkReady = await loadRazorpayCheckoutScript();
  if (!sdkReady || !window.Razorpay) {
    onError(
      "Unable to load Razorpay Checkout. Please check your internet connection or disable ad/script blockers and try again."
    );
    return;
  }

  if (!keyId || keyId.includes("YourTestKeyId")) {
    onError("Razorpay Key ID is not configured.");
    return;
  }

  let settled = false;

  const options: RazorpayCheckoutOptions = {
    key: keyId,
    amount,
    currency,
    name: "PrintCraft - Vajra Prints",
    description: `Print Order ${orderNumber} (Vajra Prints)`,
    image:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=200&q=80",
    order_id: razorpayOrderId,
    prefill: {
      name: customerName.trim(),
      email: customerEmail.trim(),
      contact: customerPhone.replace(/\s+/g, ""),
    },
    notes: {
      orderNumber,
      ...notes,
    },
    theme: {
      color: "#12161A",
    },
    retry: {
      enabled: true,
      max_count: 3,
    },
    handler: async (response: RazorpaySuccessResponse) => {
      settled = true;
      onVerifying?.();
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

        const verifyData = (await verifyRes.json()) as {
          success?: boolean;
          error?: string;
        };

        if (verifyRes.ok && verifyData.success) {
          onSuccess(orderNumber);
        } else {
          onError(
            verifyData.error ||
              "Payment verification failed. Please contact the Vajra Prints desk."
          );
        }
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Payment verification failed.";
        onError(msg);
      }
    },
    modal: {
      ondismiss: () => {
        if (!settled) {
          onDismiss?.();
        }
      },
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on("payment.failed", async (resp: RazorpayFailureResponse) => {
    const errorDescription =
      resp.error?.description ||
      resp.error?.reason ||
      "Payment was declined by your bank or UPI provider.";

    try {
      await fetch("/api/checkout/payment-failed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          razorpayOrderId: resp.error?.metadata?.order_id || razorpayOrderId,
          razorpayPaymentId: resp.error?.metadata?.payment_id,
          errorCode: resp.error?.code,
          errorDescription,
          errorReason: resp.error?.reason,
        }),
      });
    } catch {
      // Best-effort failure logging
    }

    onError(errorDescription);
  });

  rzp.open();
}
