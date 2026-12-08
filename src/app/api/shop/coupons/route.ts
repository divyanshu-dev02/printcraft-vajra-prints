import { NextResponse } from "next/server";
import { z } from "zod";
import { getCoupons } from "@/lib/shopStore";

const validateCouponSchema = z.object({
  code: z.string().trim().min(2).max(30),
  subtotal: z.number().min(0),
});

export async function GET() {
  return NextResponse.json({ success: true, coupons: getCoupons() });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = validateCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid coupon request" }, { status: 400 });
    }

    const code = parsed.data.code.toUpperCase();
    const coupon = getCoupons().find((c) => c.code === code);
    if (!coupon) {
      return NextResponse.json({ error: "Invalid or expired coupon code." }, { status: 404 });
    }
    if (parsed.data.subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        {
          error: `Minimum order of ₹${coupon.minOrderAmount.toLocaleString("en-IN")} required for ${code}.`,
        },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === "PERCENT") {
      const raw = Math.round((parsed.data.subtotal * coupon.discountValue) / 100);
      discountAmount = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
    } else {
      discountAmount = Math.min(parsed.data.subtotal, Math.round(coupon.discountValue));
    }

    return NextResponse.json({
      success: true,
      coupon,
      discountAmount,
    });
  } catch {
    return NextResponse.json({ error: "Failed to validate coupon" }, { status: 500 });
  }
}
