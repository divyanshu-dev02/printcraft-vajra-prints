import type { ShopProductItem, ShopVariantItem, PromoCouponItem } from "./shopCatalogData";

export interface ServerShopPriceResult {
  unitPrice: number;
  mrpUnitPrice: number;
  mrpTotal: number;
  subtotalBeforeSlab: number;
  slabDiscountPercent: number;
  slabDiscountAmount: number;
  subtotalAfterSlab: number;
  couponDiscountAmount: number;
  rewardsDiscountAmount: number;
  taxableAmount: number;
  gstAmount: number;
  shippingFee: number;
  finalTotal: number;
  pointsEarned: number;
}

export function calculateServerShopPrice(params: {
  product: ShopProductItem;
  variant?: ShopVariantItem;
  quantity: number;
  coupon?: PromoCouponItem | null;
  redeemPoints?: number;
  shippingFeeOverride?: number;
}): ServerShopPriceResult {
  const { product, variant, quantity, coupon, redeemPoints = 0, shippingFeeOverride } = params;
  const safeQty = Math.max(variant?.minQty ?? product.minQuantity, quantity);
  const unitBase = variant ? variant.pricePerUnit : product.basePrice;
  const mrpUnit = variant ? variant.mrpPerUnit : product.mrpPrice;

  const mrpTotal = Math.round(mrpUnit * safeQty);
  const subtotalBeforeSlab = Math.round(unitBase * safeQty);

  // Find highest matching quantity slab
  const matchingSlab = [...product.quantitySlabs]
    .sort((a, b) => b.minQty - a.minQty)
    .find((s) => safeQty >= s.minQty);

  const slabDiscountPercent = matchingSlab ? matchingSlab.discountPercent : 0;
  const slabDiscountAmount = Math.round((subtotalBeforeSlab * slabDiscountPercent) / 100);
  const subtotalAfterSlab = Math.max(0, subtotalBeforeSlab - slabDiscountAmount);

  let couponDiscountAmount = 0;
  if (coupon && coupon.isActive && subtotalAfterSlab >= coupon.minOrderAmount) {
    if (coupon.discountType === "PERCENT") {
      const raw = Math.round((subtotalAfterSlab * coupon.discountValue) / 100);
      couponDiscountAmount = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
    } else {
      couponDiscountAmount = Math.min(subtotalAfterSlab, Math.round(coupon.discountValue));
    }
  }

  const afterCoupon = Math.max(0, subtotalAfterSlab - couponDiscountAmount);
  // 1 Vajra Reward Point = ₹1 discount, capped at 25% of order subtotal
  const maxRedeemable = Math.floor(afterCoupon * 0.25);
  const rewardsDiscountAmount = Math.min(Math.max(0, Math.floor(redeemPoints)), maxRedeemable);

  const taxableAmount = Math.max(0, afterCoupon - rewardsDiscountAmount);
  const gstAmount = Math.round(taxableAmount * 0.18);
  const freeThreshold = Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || "2000");
  const baseShipping = shippingFeeOverride ?? 120;
  const shippingFee = taxableAmount >= freeThreshold || taxableAmount === 0 ? 0 : baseShipping;
  const finalTotal = taxableAmount + gstAmount + shippingFee;

  const earnPercent = Number(process.env.VAJRA_REWARDS_EARN_PERCENT || "5");
  const pointsEarned = Math.max(10, Math.round((taxableAmount * earnPercent) / 100));

  return {
    unitPrice: Number((subtotalAfterSlab / safeQty).toFixed(2)),
    mrpUnitPrice: mrpUnit,
    mrpTotal,
    subtotalBeforeSlab,
    slabDiscountPercent,
    slabDiscountAmount,
    subtotalAfterSlab,
    couponDiscountAmount,
    rewardsDiscountAmount,
    taxableAmount,
    gstAmount,
    shippingFee,
    finalTotal,
    pointsEarned,
  };
}
