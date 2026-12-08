import {
  SHOP_CATEGORIES,
  SHOP_PRODUCTS,
  PINCODE_ZONES,
  PROMO_COUPONS,
  INITIAL_DEAL_BANNERS,
  INITIAL_SHOP_REVIEWS,
} from "../src/lib/shopCatalogData";

interface PrismaDelegateLike {
  upsert: (args: Record<string, unknown>) => Promise<{ id: string }>;
  create?: (args: Record<string, unknown>) => Promise<unknown>;
  deleteMany?: (args: Record<string, unknown>) => Promise<unknown>;
}

interface SeedPrismaClient {
  shopCategory: PrismaDelegateLike;
  shopProduct: PrismaDelegateLike;
  shopVariant: PrismaDelegateLike;
  shopProductImage: Required<PrismaDelegateLike>;
  quantitySlab: Required<PrismaDelegateLike>;
  pincodeZone: PrismaDelegateLike;
  promoCoupon: PrismaDelegateLike;
  dealBanner: PrismaDelegateLike;
  shopReview: PrismaDelegateLike;
  $disconnect: () => Promise<void>;
}

async function main() {
  const pkg = (await import("@prisma/client")) as unknown as {
    PrismaClient?: new () => SeedPrismaClient;
  };
  if (!pkg.PrismaClient) {
    throw new Error("PrismaClient is not generated. Run `npx prisma generate` first.");
  }
  const prisma = new pkg.PrismaClient();
  console.log("Seeding PrintCraft Myntra-style catalog & commerce data...");

  for (const cat of SHOP_CATEGORIES) {
    await prisma.shopCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
  }

  for (const prod of SHOP_PRODUCTS) {
    const upserted = await prisma.shopProduct.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        description: prod.description,
        categorySlug: prod.categorySlug,
        basePrice: prod.basePrice,
        mrpPrice: prod.mrpPrice,
        discountPercent: prod.discountPercent,
        minQuantity: prod.minQuantity,
        ratingAvg: prod.ratingAvg,
        ratingCount: prod.ratingCount,
        popularityScore: prod.popularityScore,
        isTrending: prod.isTrending,
        isFeatured: prod.isFeatured,
        isLaserCut: prod.isLaserCut,
        editorCategory: prod.editorCategory,
        customizerPath: prod.customizerPath,
        specsJson: prod.specs,
      },
      create: {
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        categorySlug: prod.categorySlug,
        basePrice: prod.basePrice,
        mrpPrice: prod.mrpPrice,
        discountPercent: prod.discountPercent,
        minQuantity: prod.minQuantity,
        ratingAvg: prod.ratingAvg,
        ratingCount: prod.ratingCount,
        popularityScore: prod.popularityScore,
        isTrending: prod.isTrending,
        isFeatured: prod.isFeatured,
        isLaserCut: prod.isLaserCut,
        editorCategory: prod.editorCategory,
        customizerPath: prod.customizerPath,
        specsJson: prod.specs,
      },
    });

    for (const v of prod.variants) {
      await prisma.shopVariant.upsert({
        where: { sku: v.sku },
        update: {
          sizeLabel: v.sizeLabel,
          paperLabel: v.paperLabel,
          finishLabel: v.finishLabel,
          minQty: v.minQty,
          pricePerUnit: v.pricePerUnit,
          mrpPerUnit: v.mrpPerUnit,
          inStock: v.inStock,
        },
        create: {
          productId: upserted.id,
          sku: v.sku,
          sizeLabel: v.sizeLabel,
          paperLabel: v.paperLabel,
          finishLabel: v.finishLabel,
          minQty: v.minQty,
          pricePerUnit: v.pricePerUnit,
          mrpPerUnit: v.mrpPerUnit,
          inStock: v.inStock,
        },
      });
    }

    await prisma.shopProductImage.deleteMany({ where: { productId: upserted.id } });
    for (const img of prod.images) {
      await prisma.shopProductImage.create({
        data: {
          productId: upserted.id,
          url: img.url,
          altText: img.altText,
          sortOrder: img.sortOrder,
        },
      });
    }

    await prisma.quantitySlab.deleteMany({ where: { productId: upserted.id } });
    for (const slab of prod.quantitySlabs) {
      await prisma.quantitySlab.create({
        data: {
          productId: upserted.id,
          minQty: slab.minQty,
          discountPercent: slab.discountPercent,
          label: slab.label,
        },
      });
    }
  }

  for (const zone of PINCODE_ZONES) {
    await prisma.pincodeZone.upsert({
      where: { pincodePrefix: zone.pincodePrefix },
      update: zone,
      create: zone,
    });
  }

  for (const coupon of PROMO_COUPONS) {
    await prisma.promoCoupon.upsert({
      where: { code: coupon.code },
      update: coupon,
      create: coupon,
    });
  }

  for (const banner of INITIAL_DEAL_BANNERS) {
    await prisma.dealBanner.upsert({
      where: { id: banner.id },
      update: {
        title: banner.title,
        subtitle: banner.subtitle,
        badge: banner.badge,
        ctaText: banner.ctaText,
        ctaHref: banner.ctaHref,
        imageUrl: banner.imageUrl,
        discountTag: banner.discountTag,
        endsAt: banner.endsAt ? new Date(banner.endsAt) : null,
        placement: banner.placement,
        isActive: banner.isActive,
        sortOrder: banner.sortOrder,
      },
      create: {
        id: banner.id,
        title: banner.title,
        subtitle: banner.subtitle,
        badge: banner.badge,
        ctaText: banner.ctaText,
        ctaHref: banner.ctaHref,
        imageUrl: banner.imageUrl,
        discountTag: banner.discountTag,
        endsAt: banner.endsAt ? new Date(banner.endsAt) : null,
        placement: banner.placement,
        isActive: banner.isActive,
        sortOrder: banner.sortOrder,
      },
    });
  }

  for (const rev of INITIAL_SHOP_REVIEWS) {
    await prisma.shopReview.upsert({
      where: { id: rev.id },
      update: {
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        helpfulCount: rev.helpfulCount,
        status: rev.status,
      },
      create: {
        id: rev.id,
        productSlug: rev.productSlug,
        authorName: rev.authorName,
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        photoUrls: rev.photoUrls,
        verifiedPurchase: rev.verifiedPurchase,
        helpfulCount: rev.helpfulCount,
        status: rev.status,
      },
    });
  }

  console.log(`Seeded ${SHOP_CATEGORIES.length} categories and ${SHOP_PRODUCTS.length} products.`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
