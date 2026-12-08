import { NextResponse } from "next/server";
import { z } from "zod";
import { getShopCategories, getShopProducts } from "@/lib/shopStore";

const querySchema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(60).optional(),
  paper: z.string().max(60).optional(),
  finish: z.string().max(60).optional(),
  size: z.string().max(60).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(["popularity", "price_asc", "price_desc", "newest"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  suggest: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const rawParams = Object.fromEntries(url.searchParams.entries());
    const parsed = querySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid filter parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { q, category, paper, finish, size, minPrice, maxPrice, minRating, sort, page, limit, suggest } =
      parsed.data;

    const allProducts = getShopProducts();
    const categories = getShopCategories();

    if (suggest === "1" && q) {
      const term = q.toLowerCase();
      const suggestions = allProducts
        .filter((p) => p.name.toLowerCase().includes(term) || p.categorySlug.includes(term))
        .slice(0, 6)
        .map((p) => ({
          slug: p.slug,
          name: p.name,
          categorySlug: p.categorySlug,
          basePrice: p.basePrice,
          imageUrl: p.images[0]?.url || "",
        }));
      return NextResponse.json({ success: true, suggestions });
    }

    const filtered = allProducts.filter((p) => {
      if (category && category !== "all" && p.categorySlug !== category) return false;
      if (q) {
        const term = q.toLowerCase();
        const hit =
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.categorySlug.toLowerCase().includes(term);
        if (!hit) return false;
      }
      if (minPrice !== undefined && p.basePrice < minPrice) return false;
      if (maxPrice !== undefined && p.basePrice > maxPrice) return false;
      if (minRating !== undefined && p.ratingAvg < minRating) return false;
      if (paper && !p.variants.some((v) => v.paperLabel.toLowerCase().includes(paper.toLowerCase()))) {
        return false;
      }
      if (finish && !p.variants.some((v) => v.finishLabel.toLowerCase().includes(finish.toLowerCase()))) {
        return false;
      }
      if (size && !p.variants.some((v) => v.sizeLabel.toLowerCase().includes(size.toLowerCase()))) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sort === "price_asc") return a.basePrice - b.basePrice;
      if (sort === "price_desc") return b.basePrice - a.basePrice;
      if (sort === "newest") return b.id.localeCompare(a.id);
      return b.popularityScore - a.popularityScore;
    });

    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const items = sorted.slice(start, start + limit);

    // Collect facet options from all products
    const facets = {
      papers: Array.from(new Set(allProducts.flatMap((p) => p.variants.map((v) => v.paperLabel)))),
      finishes: Array.from(new Set(allProducts.flatMap((p) => p.variants.map((v) => v.finishLabel)))),
      sizes: Array.from(new Set(allProducts.flatMap((p) => p.variants.map((v) => v.sizeLabel)))),
    };

    return NextResponse.json({
      success: true,
      categories,
      products: items,
      facets,
      pagination: { page, limit, total, totalPages },
    });
  } catch (err) {
    console.error("Shop products GET error:", err);
    return NextResponse.json({ error: "Failed to load catalog" }, { status: 500 });
  }
}
