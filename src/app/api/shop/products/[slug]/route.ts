import { NextResponse } from "next/server";
import { z } from "zod";
import { getReviews, getShopProductBySlug, getShopProducts } from "@/lib/shopStore";
import { calculateServerShopPrice } from "@/lib/shopPricing";

const priceQuerySchema = z.object({
  sku: z.string().optional(),
  qty: z.coerce.number().int().min(1).max(100000).optional(),
});

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = getShopProductBySlug(slug);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const url = new URL(req.url);
    const parsed = priceQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
    const sku = parsed.success ? parsed.data.sku : undefined;
    const qty = parsed.success && parsed.data.qty ? parsed.data.qty : product.minQuantity;

    const activeVariant =
      product.variants.find((v) => v.sku === sku) || product.variants[0];

    const price = calculateServerShopPrice({
      product,
      variant: activeVariant,
      quantity: qty,
    });

    const reviews = getReviews(slug);
    const histogram = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((r) => r.rating === star).length,
    }));

    const all = getShopProducts();
    const youMayAlsoLike = all
      .filter((p) => p.slug !== slug && p.categorySlug === product.categorySlug)
      .slice(0, 4);
    const frequentlyBoughtTogether = all.filter((p) =>
      product.frequentlyBoughtWith.includes(p.slug)
    );

    return NextResponse.json({
      success: true,
      product,
      activeVariant,
      price,
      reviews,
      histogram,
      recommendations: {
        youMayAlsoLike,
        frequentlyBoughtTogether,
      },
    });
  } catch (err) {
    console.error("Shop product detail error:", err);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}
