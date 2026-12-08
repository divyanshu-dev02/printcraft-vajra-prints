import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addReview,
  getReviews,
  moderateReview,
  voteReviewHelpful,
} from "@/lib/shopStore";

const createReviewSchema = z.object({
  productSlug: z.string().min(1),
  userId: z.string().optional(),
  authorName: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  comment: z.string().trim().min(5).max(1000),
  photoUrls: z.array(z.string().url()).max(3).optional(),
  verifiedPurchase: z.boolean().optional(),
});

const patchReviewSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("helpful"),
    reviewId: z.string().min(1),
  }),
  z.object({
    action: z.literal("moderate"),
    reviewId: z.string().min(1),
    status: z.enum(["APPROVED", "REJECTED", "PENDING"]),
  }),
]);

function isAdmin(req: Request) {
  return req.headers.get("cookie")?.includes("printcraft_admin=authenticated") === true;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const slug = url.searchParams.get("productSlug") || undefined;
  const includeAll = url.searchParams.get("all") === "1" && isAdmin(req);
  return NextResponse.json({ success: true, reviews: getReviews(slug, includeAll) });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review payload" },
        { status: 400 }
      );
    }

    const review = addReview({
      ...parsed.data,
      photoUrls: parsed.data.photoUrls ?? [],
      verifiedPurchase: parsed.data.verifiedPurchase ?? true,
      status: "APPROVED",
    });

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = patchReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid review update" }, { status: 400 });
    }

    if (parsed.data.action === "helpful") {
      const updated = voteReviewHelpful(parsed.data.reviewId);
      if (!updated) return NextResponse.json({ error: "Review not found" }, { status: 404 });
      return NextResponse.json({ success: true, review: updated });
    }

    if (!isAdmin(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const updated = moderateReview(parsed.data.reviewId, parsed.data.status);
    if (!updated) return NextResponse.json({ error: "Review not found" }, { status: 404 });
    return NextResponse.json({ success: true, review: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update review" }, { status: 500 });
  }
}
