import { addNotification } from "./shopStore";

export interface NotifyOrderStatusParams {
  userId: string;
  orderNumber: string;
  customerEmail?: string;
  customerName?: string;
  newStatus: string;
}

/**
 * Unified notification helper: creates an in-app notification and dispatches
 * a Resend status email when RESEND_API_KEY is configured.
 */
export async function notifyOrderStatusChange(params: NotifyOrderStatusParams) {
  const { userId, orderNumber, customerEmail, customerName, newStatus } = params;

  const notif = addNotification({
    userId,
    title: `Order ${orderNumber} is now ${newStatus}`,
    message: `Your Vajra Prints job #${orderNumber} has moved to ${newStatus}. Tap to view timeline.`,
    type: "ORDER",
    linkUrl: `/orders/${orderNumber}`,
  });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.includes("123456789") || !customerEmail) {
    return { success: true, simulatedEmail: true, notification: notif };
  }

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    await resend.emails.send({
      from: "PrintCraft - Vajra Prints <orders@vajraprints.in>",
      to: [customerEmail],
      subject: `Order ${orderNumber} Update: ${newStatus}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FDFBF7; padding: 32px; color: #12161A;">
          <h2 style="border-bottom: 2px solid #D4AF37; padding-bottom: 8px;">PrintCraft – Vajra Prints</h2>
          <p>Hi ${customerName || "Valued Customer"},</p>
          <p>Your order <strong>${orderNumber}</strong> is now in stage: <strong>${newStatus}</strong>.</p>
          <p><a href="${appUrl}/orders/${orderNumber}" style="color: #B38F4D;">Track your order live →</a></p>
        </div>
      `,
    });
    return { success: true, simulatedEmail: false, notification: notif };
  } catch (err) {
    console.error("Status notification email error:", err);
    return { success: true, simulatedEmail: true, notification: notif };
  }
}
