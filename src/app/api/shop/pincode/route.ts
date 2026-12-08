import { NextResponse } from "next/server";
import { z } from "zod";
import { lookupPincode } from "@/lib/shopStore";

const pincodeSchema = z.object({
  pincode: z.string().regex(/^\d{6}$/, "Please enter a valid 6-digit Indian pincode"),
});

function formatEstimate(minDays: number, maxDays: number) {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const start = new Date(Date.now() + minDays * 86400000);
  const end = new Date(Date.now() + maxDays * 86400000);
  return `${fmt(start)} – ${fmt(end)}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = pincodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid pincode" },
        { status: 400 }
      );
    }

    const zone = lookupPincode(parsed.data.pincode);
    if (!zone) {
      return NextResponse.json({ error: "Pincode not serviceable" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      pincode: parsed.data.pincode,
      zone,
      estimatedDelivery: formatEstimate(zone.minDays, zone.maxDays),
    });
  } catch {
    return NextResponse.json({ error: "Failed to check pincode" }, { status: 500 });
  }
}
