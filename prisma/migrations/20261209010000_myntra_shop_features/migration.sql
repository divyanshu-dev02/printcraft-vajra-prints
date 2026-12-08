-- Additive Myntra-style shopping experience tables for PrintCraft (Vajra Prints)

CREATE TABLE IF NOT EXISTS "shop_categories" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT,
  "icon" TEXT,
  "imageUrl" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "shop_categories_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "shop_categories_slug_key" ON "shop_categories"("slug");

CREATE TABLE IF NOT EXISTS "shop_products" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "categorySlug" TEXT NOT NULL,
  "basePrice" DOUBLE PRECISION NOT NULL,
  "mrpPrice" DOUBLE PRECISION NOT NULL,
  "discountPercent" INTEGER NOT NULL DEFAULT 0,
  "minQuantity" INTEGER NOT NULL DEFAULT 50,
  "ratingAvg" DOUBLE PRECISION NOT NULL DEFAULT 4.8,
  "ratingCount" INTEGER NOT NULL DEFAULT 0,
  "popularityScore" INTEGER NOT NULL DEFAULT 100,
  "isTrending" BOOLEAN NOT NULL DEFAULT false,
  "isFeatured" BOOLEAN NOT NULL DEFAULT false,
  "isLaserCut" BOOLEAN NOT NULL DEFAULT false,
  "editorCategory" TEXT,
  "customizerPath" TEXT,
  "specsJson" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "shop_products_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "shop_products_categorySlug_fkey" FOREIGN KEY ("categorySlug") REFERENCES "shop_categories"("slug") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "shop_products_slug_key" ON "shop_products"("slug");

CREATE TABLE IF NOT EXISTS "shop_variants" (
  "id" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "sku" TEXT NOT NULL,
  "sizeLabel" TEXT NOT NULL,
  "paperLabel" TEXT NOT NULL,
  "finishLabel" TEXT NOT NULL,
  "minQty" INTEGER NOT NULL DEFAULT 50,
  "pricePerUnit" DOUBLE PRECISION NOT NULL,
  "mrpPerUnit" DOUBLE PRECISION NOT NULL,
  "inStock" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "shop_variants_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "shop_variants_productId_fkey" FOREIGN KEY ("productId") REFERENCES "shop_products"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "shop_variants_sku_key" ON "shop_variants"("sku");

CREATE TABLE IF NOT EXISTS "shop_product_images" (
  "id" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "altText" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "shop_product_images_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "shop_product_images_productId_fkey" FOREIGN KEY ("productId") REFERENCES "shop_products"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "quantity_slabs" (
  "id" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "minQty" INTEGER NOT NULL,
  "discountPercent" INTEGER NOT NULL,
  "label" TEXT NOT NULL,
  CONSTRAINT "quantity_slabs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "quantity_slabs_productId_fkey" FOREIGN KEY ("productId") REFERENCES "shop_products"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "pincode_zones" (
  "id" TEXT NOT NULL,
  "pincodePrefix" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "serviceable" BOOLEAN NOT NULL DEFAULT true,
  "minDays" INTEGER NOT NULL DEFAULT 2,
  "maxDays" INTEGER NOT NULL DEFAULT 5,
  "shippingFee" DOUBLE PRECISION NOT NULL DEFAULT 120,
  "expressAvailable" BOOLEAN NOT NULL DEFAULT false,
  "codAvailable" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "pincode_zones_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "pincode_zones_pincodePrefix_key" ON "pincode_zones"("pincodePrefix");

CREATE TABLE IF NOT EXISTS "promo_coupons" (
  "id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "discountType" TEXT NOT NULL,
  "discountValue" DOUBLE PRECISION NOT NULL,
  "minOrderAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "maxDiscount" DOUBLE PRECISION,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "expiresAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "promo_coupons_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "promo_coupons_code_key" ON "promo_coupons"("code");

CREATE TABLE IF NOT EXISTS "shop_reviews" (
  "id" TEXT NOT NULL,
  "productSlug" TEXT NOT NULL,
  "userId" TEXT,
  "authorName" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "comment" TEXT NOT NULL,
  "photoUrls" JSONB,
  "verifiedPurchase" BOOLEAN NOT NULL DEFAULT false,
  "helpfulCount" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'APPROVED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "shop_reviews_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "saved_addresses" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "label" TEXT NOT NULL DEFAULT 'Home',
  "fullName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "line1" TEXT NOT NULL,
  "line2" TEXT,
  "city" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "postalCode" TEXT NOT NULL,
  "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "saved_addresses_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "return_requests" (
  "id" TEXT NOT NULL,
  "orderNumber" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "photoUrl" TEXT,
  "requestType" TEXT NOT NULL DEFAULT 'EXCHANGE',
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "adminNotes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "return_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "rewards_ledger" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "orderNumber" TEXT,
  "points" INTEGER NOT NULL,
  "type" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "rewards_ledger_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "deal_banners" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "subtitle" TEXT NOT NULL,
  "badge" TEXT,
  "ctaText" TEXT NOT NULL,
  "ctaHref" TEXT NOT NULL,
  "imageUrl" TEXT,
  "discountTag" TEXT,
  "endsAt" TIMESTAMP(3),
  "placement" TEXT NOT NULL DEFAULT 'HERO',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "deal_banners_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "app_notifications" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "type" TEXT NOT NULL DEFAULT 'ORDER',
  "linkUrl" TEXT,
  "isRead" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "app_notifications_pkey" PRIMARY KEY ("id")
);
