CREATE TYPE "OrderStatus" AS ENUM ('PLACED','PAID','PROOFING','PRINTING','SHIPPED');
CREATE TABLE "DemoOrder" (
  "id" TEXT PRIMARY KEY, "email" TEXT NOT NULL, "sku" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL CHECK ("quantity" BETWEEN 1 AND 2500),
  "unitPaise" INTEGER NOT NULL CHECK ("unitPaise" >= 0),
  "subtotalPaise" INTEGER NOT NULL CHECK ("subtotalPaise" >= 0),
  "estimatedTaxPaise" INTEGER NOT NULL CHECK ("estimatedTaxPaise" >= 0),
  "shippingPaise" INTEGER NOT NULL CHECK ("shippingPaise" >= 0),
  "totalPaise" INTEGER NOT NULL CHECK ("totalPaise" = "subtotalPaise" + "estimatedTaxPaise" + "shippingPaise"),
  "status" "OrderStatus" NOT NULL DEFAULT 'PLACED',
  "requestKey" TEXT NOT NULL UNIQUE, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "StatusHistory" (
  "id" SERIAL PRIMARY KEY, "orderId" TEXT NOT NULL REFERENCES "DemoOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "status" "OrderStatus" NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "DemoOrder_createdAt_idx" ON "DemoOrder"("createdAt");
CREATE INDEX "StatusHistory_orderId_createdAt_idx" ON "StatusHistory"("orderId","createdAt");
