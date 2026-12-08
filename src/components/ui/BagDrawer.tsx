"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import {
  useBagUiStore,
  calculateCouponDiscount,
} from "@/store/useBagUiStore";
import { INITIAL_PRODUCTS } from "@/lib/mockData";
import { SHOP_PRODUCTS } from "@/lib/shopCatalogData";
import {
  ShoppingBag,
  Heart,
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Truck,
  Tag,
  Check,
  ShieldCheck,
} from "./icons";

export default function BagDrawer() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const {
    isOpen,
    activeTab,
    appliedCoupon,
    appliedDiscount,
    closeDrawer,
    setActiveTab,
    setAppliedCoupon,
  } = useBagUiStore();

  const { items, addItem, removeItem, updateQuantity, getSubtotal, getShipping } =
    useCartStore();
  const { wishlistIds, removeFromWishlist } = useWishlistStore();

  const [couponInput, setCouponInput] = useState("");
  const [verifyingCoupon, setVerifyingCoupon] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  if (!mounted || !isOpen) return null;

  const subtotal = getSubtotal();
  const discount = appliedCoupon
    ? appliedDiscount || calculateCouponDiscount(subtotal, appliedCoupon)
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = Math.round(discountedSubtotal * 0.18);
  const shipping = getShipping();
  const finalTotal = discountedSubtotal + tax + shipping;

  const freeShippingThreshold = 2000;
  const freeShippingRemaining = Math.max(0, freeShippingThreshold - subtotal);
  const shippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const wishlistedProducts = [
    ...SHOP_PRODUCTS.filter((p) => wishlistIds.includes(p.id)).map((p) => ({
      id: p.id,
      slug: `/shop/${p.slug}`,
      name: p.name,
      imageUrl: p.images[0]?.url || "",
      basePrice: p.basePrice,
      minQuantity: p.minQuantity,
      category: p.categorySlug.toUpperCase(),
      defaultOptions: p.variants[0]
        ? ({
            size: p.variants[0].sizeLabel,
            paper: p.variants[0].paperLabel,
            finish: p.variants[0].finishLabel,
          } as Record<string, string>)
        : ({} as Record<string, string>),
    })),
    ...INITIAL_PRODUCTS.filter((p) => wishlistIds.includes(p.id)).map((p) => ({
      id: p.id,
      slug: `/products/${p.slug}`,
      name: p.name,
      imageUrl: p.imageUrl,
      basePrice: p.basePrice,
      minQuantity: p.minQuantity,
      category: p.category,
      defaultOptions: {} as Record<string, string>,
    })),
  ];

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setVerifyingCoupon(true);
    setCouponMsg(null);
    try {
      const res = await fetch("/api/shop/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setCouponMsg({
          ok: false,
          text: data.error || "Invalid or inapplicable coupon code.",
        });
        return;
      }
      setAppliedCoupon(data.coupon.code, data.discountAmount);
      setCouponMsg({
        ok: true,
        text: `${data.coupon.code} verified & applied! (-₹${data.discountAmount.toLocaleString("en-IN")})`,
      });
      setCouponInput("");
    } catch {
      setCouponMsg({ ok: false, text: "Could not verify coupon right now." });
    } finally {
      setVerifyingCoupon(false);
    }
  };

  const handleMoveToBag = (prod: (typeof wishlistedProducts)[number]) => {
    addItem({
      productId: prod.id,
      productName: prod.name,
      productImage: prod.imageUrl,
      category: prod.category,
      quantity: prod.minQuantity,
      unitPrice: prod.basePrice,
      totalPrice: prod.basePrice * prod.minQuantity,
      selectedOptions: prod.defaultOptions,
    });
    removeFromWishlist(prod.id);
    setActiveTab("BAG");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Wishlist"
    >
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className="fixed inset-0 bg-[#12161A]/50 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-md bg-[#FDFBF7] h-full shadow-2xl border-l border-[#E5DEC9] flex flex-col z-10">
        {/* Top Tabs Header */}
        <div className="px-5 pt-4 pb-3 bg-white border-b border-[#E8E2D5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("BAG")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition ${
                activeTab === "BAG"
                  ? "bg-[#12161A] text-[#FDFBF7]"
                  : "text-[#5A5346] hover:bg-[#F3EFE6]"
              }`}
            >
              <ShoppingBag size={14} />
              <span>Bag ({items.reduce((s, i) => s + i.quantity, 0)})</span>
            </button>
            <button
              onClick={() => setActiveTab("WISHLIST")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition ${
                activeTab === "WISHLIST"
                  ? "bg-[#12161A] text-[#FDFBF7]"
                  : "text-[#5A5346] hover:bg-[#F3EFE6]"
              }`}
            >
              <Heart size={14} filled={wishlistIds.length > 0} className="text-[#D4AF37]" />
              <span>Wishlist ({wishlistedProducts.length})</span>
            </button>
          </div>

          <button
            onClick={closeDrawer}
            aria-label="Close drawer"
            className="p-2 rounded-lg text-[#5A5346] hover:text-[#12161A] hover:bg-[#ECE6D8] transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        {activeTab === "BAG" ? (
          <>
            {/* Free Shipping Progress */}
            {items.length > 0 && (
              <div className="px-5 py-3 bg-[#FAF7F0] border-b border-[#E8E2D5]">
                <div className="flex items-center gap-2 text-xs text-[#12161A] mb-1.5">
                  <Truck size={15} className="text-[#D4AF37] shrink-0" />
                  {freeShippingRemaining > 0 ? (
                    <span>
                      Add <strong>₹{freeShippingRemaining.toLocaleString("en-IN")}</strong> more for{" "}
                      <strong className="text-emerald-700">FREE Express Delivery</strong>
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-semibold">
                      Yay! Your bag qualifies for FREE Express Delivery.
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E8E2D5] overflow-hidden">
                  <div
                    className="h-full bg-[#D4AF37] transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Bag Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#ECE6D8] flex items-center justify-center text-[#6B6354] mb-4">
                    <ShoppingBag size={28} />
                  </div>
                  <p className="font-serif font-bold text-lg text-[#12161A]">
                    Hey, your bag feels so light!
                  </p>
                  <p className="text-xs text-[#5A5346] mt-1 max-w-xs">
                    There is nothing in your bag. Explore our catalog or move saved items from your Wishlist.
                  </p>
                  <div className="mt-6 flex gap-3">
                    <Link
                      href="/products"
                      onClick={closeDrawer}
                      className="btn-primary px-4 py-2.5 text-xs uppercase tracking-wider"
                    >
                      Explore Catalog
                    </Link>
                    {wishlistedProducts.length > 0 && (
                      <button
                        onClick={() => setActiveTab("WISHLIST")}
                        className="btn-secondary px-4 py-2.5 text-xs uppercase tracking-wider"
                      >
                        View Wishlist
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-3.5 rounded-xl border border-[#E8E2D5] flex gap-3.5 shadow-2xs"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#F8F5EE] border border-[#E8E2D5] shrink-0">
                      <img
                        src={item.designSnapshot?.previewUrl || item.productImage}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif font-bold text-sm text-[#12161A] truncate">
                          {item.productName}
                        </h4>
                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.productName}`}
                          className="text-neutral-400 hover:text-red-600 transition shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#6B6354] truncate mt-0.5">
                        {Object.entries(item.selectedOptions)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(" • ") || item.category.replace("_", " ")}
                      </p>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center border border-[#DCD5C5] rounded-md bg-[#FAF7F0]">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 10)}
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-neutral-600 hover:text-black disabled:opacity-30"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-2 text-[11px] font-mono font-semibold text-[#12161A]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 10)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-neutral-600 hover:text-black"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="font-serif font-bold text-sm text-[#12161A]">
                            ₹{item.totalPrice.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary & CTAs */}
            {items.length > 0 && (
              <div className="p-5 bg-white border-t border-[#E8E2D5] space-y-4">
                {/* Quick Coupon Form */}
                <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag
                        size={13}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6354]"
                      />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Promo code (e.g. VAJRA10)"
                        className="input-atelier pl-8 pr-3 py-1.5 text-xs uppercase"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={verifyingCoupon}
                      className="px-3.5 py-1.5 rounded-lg bg-[#ECE6D8] hover:bg-[#D4AF37] text-[#12161A] text-xs font-semibold transition disabled:opacity-50"
                    >
                      {verifyingCoupon ? "..." : "Apply"}
                    </button>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-[11px] text-emerald-700 font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Check size={12} /> {appliedCoupon} applied (-₹{discount.toLocaleString("en-IN")})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponMsg(null);
                        }}
                        className="text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {couponMsg && !appliedCoupon && (
                    <p className={`text-[11px] ${couponMsg.ok ? "text-emerald-700" : "text-rose-600"}`}>
                      {couponMsg.text}
                    </p>
                  )}
                </form>

                {/* Price Breakdown */}
                <div className="space-y-1 text-xs text-[#5A5346] border-t border-[#E8E2D5] pt-3">
                  <div className="flex justify-between">
                    <span>Bag Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Coupon Discount ({appliedCoupon})</span>
                      <span>-₹{discount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>GST (18%) + Courier</span>
                    <span>₹{(tax + shipping).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-sm font-serif font-bold text-[#12161A] pt-1">
                    <span>Estimated Total</span>
                    <span>₹{finalTotal.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="btn-secondary py-3 px-3 text-xs uppercase tracking-wider text-center"
                  >
                    Go to Cart
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="btn-primary py-3 px-3 text-xs uppercase tracking-wider text-center"
                  >
                    <span>Review Order</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B6354]">
                  <ShieldCheck size={13} className="text-[#D4AF37]" />
                  <span>100% Authentic Prepress &amp; Razorpay Secure</span>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Wishlist Tab */
          <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
            {wishlistedProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-[#ECE6D8] flex items-center justify-center text-[#D4AF37] mb-4">
                  <Heart size={28} />
                </div>
                <p className="font-serif font-bold text-lg text-[#12161A]">
                  Your Wishlist is Empty
                </p>
                <p className="text-xs text-[#5A5346] mt-1 max-w-xs">
                  Tap the heart icon on any print suite or packaging box to save it for later.
                </p>
                <Link
                  href="/products"
                  onClick={closeDrawer}
                  className="mt-6 btn-primary px-5 py-2.5 text-xs uppercase tracking-wider"
                >
                  Browse Catalog
                </Link>
              </div>
            ) : (
              wishlistedProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white p-3.5 rounded-xl border border-[#E8E2D5] flex gap-3.5 shadow-2xs"
                >
                  <Link
                    href={prod.slug}
                    onClick={closeDrawer}
                    className="w-16 h-16 rounded-lg overflow-hidden bg-[#F8F5EE] border border-[#E8E2D5] shrink-0"
                  >
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={prod.slug}
                        onClick={closeDrawer}
                        className="font-serif font-bold text-sm text-[#12161A] truncate hover:text-[#B38F4D]"
                      >
                        {prod.name}
                      </Link>
                      <button
                        onClick={() => removeFromWishlist(prod.id)}
                        aria-label={`Remove ${prod.name} from wishlist`}
                        className="text-neutral-400 hover:text-red-600 transition shrink-0"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <p className="text-xs font-semibold text-[#12161A] mt-0.5">
                      ₹{prod.basePrice.toLocaleString("en-IN")}{" "}
                      <span className="text-[11px] font-normal text-[#6B6354]">
                        / unit (Min {prod.minQuantity})
                      </span>
                    </p>
                    <button
                      onClick={() => handleMoveToBag(prod)}
                      className="mt-2.5 w-full py-1.5 px-3 rounded-lg bg-[#12161A] text-[#FDFBF7] text-[11px] font-semibold uppercase tracking-wider hover:bg-neutral-800 transition"
                    >
                      Move to Bag
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
