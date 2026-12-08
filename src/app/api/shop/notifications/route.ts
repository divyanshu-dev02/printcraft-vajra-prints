import { NextResponse } from "next/server";
import { z } from "zod";
import { getNotifications, markNotificationsRead } from "@/lib/shopStore";
import { notifyOrderStatusChange } from "@/lib/notifications";

const createNotifSchema = z.object({
  userId: z.string().default("ALL"),
  orderNumber: z.string().min(1),
  customerEmail: z.string().email().optional(),
  customerName: z.string().optional(),
  newStatus: z.string().min(1),
});

const patchNotifSchema = z.object({
  userId: z.string().default("guest"),
  notificationId: z.string().optional(),
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId") || "guest";
  const notifications = getNotifications(userId);
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  return NextResponse.json({ success: true, notifications, unreadCount });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = createNotifSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notification payload" }, { status: 400 });
  }
  const result = await notifyOrderStatusChange(parsed.data);
  return NextResponse.json(result, { status: 201 });
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const parsed = patchNotifSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid mark-read request" }, { status: 400 });
  }
  markNotificationsRead(parsed.data.userId, parsed.data.notificationId);
  return NextResponse.json({ success: true });
}
