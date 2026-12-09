import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addRewardsEntry,
  createReturnRequest,
  deleteAddress,
  getAddresses,
  getReturnRequests,
  getRewardsBalanceAndLedger,
  saveAddress,
  updateReturnRequestStatus,
} from "@/lib/shopStore";
import { getOrderByNumber, updateOrderStatus } from "@/lib/orderStore";

const addressSchema = z.object({
  id: z.string().optional(),
  userId: z.string().min(1),
  label: z.string().trim().min(1).max(40),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(20),
  line1: z.string().trim().min(4).max(200),
  line2: z.string().max(200).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().regex(/^\d{6}$/, "Valid 6-digit PIN required"),
  isDefault: z.boolean().default(false),
});

const returnSchema = z.object({
  orderNumber: z.string().min(1),
  userId: z.string().min(1),
  reason: z.string().trim().min(3).max(120),
  description: z.string().trim().min(5).max(1000),
  photoUrl: z.string().max(200000).optional(),
  requestType: z.enum(["RETURN", "EXCHANGE", "REPRINT"]).default("EXCHANGE"),
});

const postActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save_address"), payload: addressSchema }),
  z.object({ action: z.literal("create_return"), payload: returnSchema }),
  z.object({
    action: z.literal("cancel_order"),
    orderNumber: z.string().min(1),
    userId: z.string().min(1),
  }),
  z.object({
    action: z.literal("validate_redeem_points"),
    userId: z.string().min(1),
    points: z.number().int().min(0),
    subtotal: z.number().min(0),
  }),
  z.object({
    action: z.literal("record_order_rewards"),
    userId: z.string().min(1),
    orderNumber: z.string().min(1),
    earnedPoints: z.number().int().min(0),
    redeemedPoints: z.number().int().min(0).default(0),
  }),
]);

const adminReturnPatchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["APPROVED", "REJECTED"]),
  adminNotes: z.string().max(500).optional(),
});

function isAdmin(req: Request) {
  return req.headers.get("cookie")?.includes("printcraft_admin=authenticated") === true;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId") || "guest";
  const adminAll = url.searchParams.get("all") === "1" && isAdmin(req);

  return NextResponse.json({
    success: true,
    addresses: getAddresses(userId),
    returns: getReturnRequests(adminAll ? undefined : userId),
    rewards: getRewardsBalanceAndLedger(userId),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = postActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid account request" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.action === "save_address") {
      const address = saveAddress(data.payload);
      return NextResponse.json({ success: true, address });
    }

    if (data.action === "create_return") {
      const reqItem = createReturnRequest(data.payload);
      return NextResponse.json({ success: true, returnRequest: reqItem }, { status: 201 });
    }

    if (data.action === "cancel_order") {
      const existing = await getOrderByNumber(data.orderNumber);
      if (!existing) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      if (existing.status !== "PLACED") {
        return NextResponse.json(
          { error: "Only PLACED orders can be cancelled before payment/proofing." },
          { status: 400 }
        );
      }
      const updated = await updateOrderStatus(data.orderNumber, { status: "CANCELLED" });
      return NextResponse.json({ success: true, order: updated });
    }

    if (data.action === "validate_redeem_points") {
      const { balance } = getRewardsBalanceAndLedger(data.userId);
      const maxAllowedByOrder = Math.floor(data.subtotal * 0.25);
      const redeemable = Math.min(data.points, balance, maxAllowedByOrder);
      return NextResponse.json({
        success: true,
        balance,
        redeemablePoints: Math.max(0, redeemable),
        discountRupees: Math.max(0, redeemable),
      });
    }

    if (data.action === "record_order_rewards") {
      if (data.redeemedPoints > 0) {
        addRewardsEntry({
          userId: data.userId,
          orderNumber: data.orderNumber,
          points: data.redeemedPoints,
          type: "REDEEM",
          description: `Redeemed at checkout for Order #${data.orderNumber}`,
        });
      }
      if (data.earnedPoints > 0) {
        addRewardsEntry({
          userId: data.userId,
          orderNumber: data.orderNumber,
          points: data.earnedPoints,
          type: "EARN",
          description: `Vajra Rewards earned on Order #${data.orderNumber}`,
        });
      }
      return NextResponse.json({
        success: true,
        rewards: getRewardsBalanceAndLedger(data.userId),
      });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Account operation failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = adminReturnPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid return status update" }, { status: 400 });
  }
  const updated = updateReturnRequestStatus(
    parsed.data.id,
    parsed.data.status,
    parsed.data.adminNotes
  );
  if (!updated) {
    return NextResponse.json({ error: "Return request not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, returnRequest: updated });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId");
  const addressId = url.searchParams.get("addressId");
  if (!userId || !addressId) {
    return NextResponse.json({ error: "userId and addressId are required" }, { status: 400 });
  }
  deleteAddress(userId, addressId);
  return NextResponse.json({ success: true });
}
