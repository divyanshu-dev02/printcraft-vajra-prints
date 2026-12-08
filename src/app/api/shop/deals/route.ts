import { NextResponse } from "next/server";
import { z } from "zod";
import { getDealBanners, upsertDealBanner } from "@/lib/shopStore";

const dealSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().min(2).max(300),
  badge: z.string().max(40).optional(),
  ctaText: z.string().trim().min(2).max(40),
  ctaHref: z.string().trim().min(1).max(200),
  imageUrl: z.string().max(500).optional(),
  discountTag: z.string().max(40).optional(),
  endsAt: z.string().optional(),
  placement: z.enum(["HERO", "DEAL_OF_DAY", "FESTIVAL"]).default("DEAL_OF_DAY"),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(1),
});

function isAdmin(req: Request) {
  return req.headers.get("cookie")?.includes("printcraft_admin=authenticated") === true;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const includeAll = url.searchParams.get("all") === "1" && isAdmin(req);
  return NextResponse.json({ success: true, deals: getDealBanners(includeAll) });
}

export async function POST(req: Request) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = dealSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid deal banner" },
      { status: 400 }
    );
  }
  const deal = upsertDealBanner(parsed.data);
  return NextResponse.json({ success: true, deal }, { status: 201 });
}
