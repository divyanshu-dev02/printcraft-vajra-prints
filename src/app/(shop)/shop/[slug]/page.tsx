"use client";

import React, { use, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type {
  ShopProductItem,
  ShopVariantItem,
  ShopReviewItem,
} from "@/lib/shopCatalogData";
import type { ServerShopPriceResult } from "@/lib/shopPricing";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useBagUiStore } from "@/store/useBagUiStore";
import {
  Heart,
  Star,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Box,
  Scissors,
  Truck,
  ShieldCheck,
  Check,
  X,
} from "@/components/ui/icons";

const RECENTLY_VIEWED_KEY = "printcraft_recently_viewed";

interface PincodeResponse {
  success: boolean;
  pincode: string;
  estimatedDelivery: string;
  zone: {
    city: string;
    state: string;
    serviceable: boolean;
    shippingFee: number;
    expressAvailable: boolean;
    codAvailable: boolean;
  };
}

export default function ShopProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [product, setProduct] = useState<ShopProductItem | null>(null);
  const [selectedSku, setSelectedSku] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(50);
  const [serverPrice, setServerPrice] = useState<ServerShopPriceResult | null>(null);
  const [reviews, setReviews] = useState<ShopReviewItem[]>([]);
  const [histogram, setHistogram] = useState<Array<{ star: number; count: number }>>([]);
  const [recs, setRecs] = useState<{
    youMayAlsoLike: ShopProductItem[];
    frequentlyBoughtTogether: ShopProductItem[];
  }>({ youMayAlsoLike: [], frequentlyBoughtTogether: [] });
  const [recentlyViewed, setRecentlyViewed] = useState<
    Array<{ slug: string; name: string; imageUrl: string; basePrice: number }>
  >([]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedToBag, setAddedToBag] = useState(false);

  // Pincode
  const [pincode, setPincode] = useState("560053");
  const [pincodeInfo, setPincodeInfo] = useState<PincodeResponse | null>(null);
  const [pincodeError, setPincodeError] = useState<string | null>(null);

  // Review form
  const [revName, setRevName] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revPhotoUrl, setRevPhotoUrl] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const { wishlistIds, toggleWishlist } = useWishlistStore();
  const openDrawer = useBagUiStore((s) => s.openDrawer);

  // Initial load
  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => {
        if (!active) return null;
        setLoading(true);
        return fetch(`/api/shop/products/${encodeURIComponent(slug)}`);
      })
      .then((r) => (r ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (!data.success || !data.product) {
          setErrorMsg(data.error || "Product not found");
          return;
        }
        const p: ShopProductItem = data.product;
        setProduct(p);
        setSelectedSku(data.activeVariant?.sku || p.variants[0]?.sku || "");
        setQuantity(p.minQuantity);
        setServerPrice(data.price);
        setReviews(data.reviews || []);
        setHistogram(data.histogram || []);
        setRecs(data.recommendations || { youMayAlsoLike: [], frequentlyBoughtTogether: [] });

        // Update recently viewed in localStorage
        try {
          const prev = JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]") as Array<{
            slug: string;
            name: string;
            imageUrl: string;
            basePrice: number;
          }>;
          const filtered = prev.filter((item) => item.slug !== p.slug);
          setRecentlyViewed(filtered.slice(0, 4));
          const updated = [
            {
              slug: p.slug,
              name: p.name,
              imageUrl: p.images[0]?.url || "",
              basePrice: p.basePrice,
            },
            ...filtered,
          ].slice(0, 8);
          localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
      })
      .catch(() => {
        if (active) setErrorMsg("Failed to load product details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  // Live server-calculated price whenever variant SKU or quantity changes
  useEffect(() => {
    if (!product || !selectedSku) return;
    let active = true;
    fetch(
      `/api/shop/products/${encodeURIComponent(slug)}?sku=${encodeURIComponent(
        selectedSku
      )}&qty=${quantity}`
    )
      .then((r) => r.json())
      .then((d) => {
        if (active && d.success && d.price) {
          setServerPrice(d.price);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug, product, selectedSku, quantity]);

  // Auto-check default pincode once
  useEffect(() => {
    fetch("/api/shop/pincode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pincode: "560053" }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setPincodeInfo(d);
      })
      .catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 h-[460px] rounded-2xl skeleton-shimmer" />
        <div className="lg:col-span-6 h-[460px] rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  if (errorMsg || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
        <h1 className="text-3xl font-serif font-bold text-[#12161A]">Product Not Found</h1>
        <p className="text-sm text-[#5A5346]">{errorMsg || "Unable to find this print suite."}</p>
        <Link href="/shop" className="btn-primary px-6 py-3 text-xs uppercase tracking-wider">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const activeVariant: ShopVariantItem | undefined =
    product.variants.find((v) => v.sku === selectedSku) || product.variants[0];
  const isWishlisted = mounted && wishlistIds.includes(product.id);

  const handleAddToBag = () => {
    if (!serverPrice) return;
    addItem({
      productId: product.id,
      productName: product.name,
      productImage: product.images[0]?.url || "",
      category: product.categorySlug.toUpperCase(),
      quantity,
      unitPrice: serverPrice.unitPrice,
      totalPrice: serverPrice.subtotalAfterSlab,
      selectedOptions: activeVariant
        ? {
            size: activeVariant.sizeLabel,
            paper: activeVariant.paperLabel,
            finish: activeVariant.finishLabel,
          }
        : {},
    });
    setAddedToBag(true);
    openDrawer("BAG");
  };

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    setPincodeError(null);
    const res = await fetch("/api/shop/pincode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pincode }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setPincodeError(data.error || "Invalid pincode");
      setPincodeInfo(null);
      return;
    }
    setPincodeInfo(data);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevSubmitting(true);
    try {
      const res = await fetch("/api/shop/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          authorName: revName,
          rating: revRating,
          title: revTitle,
          comment: revComment,
          photoUrls: revPhotoUrl.trim() ? [revPhotoUrl.trim()] : [],
          verifiedPurchase: true,
        }),
      });
      const data = await res.json();
      if (data.success && data.review) {
        setReviews((prev) => [data.review, ...prev]);
        setRevName("");
        setRevTitle("");
        setRevComment("");
        setRevPhotoUrl("");
      }
    } finally {
      setRevSubmitting(false);
    }
  };

  const handleHelpfulVote = async (reviewId: string) => {
    const res = await fetch("/api/shop/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "helpful", reviewId }),
    });
    const data = await res.json();
    if (data.success && data.review) {
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? data.review : r)));
    }
  };

  const customizeHref = product.customizerPath
    ? product.customizerPath
    : product.editorCategory
    ? `/editor?category=${product.editorCategory}`
    : "/laser-cutting";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    brand: { "@type": "Brand", name: "Vajra Prints — PrintCraft" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: serverPrice?.unitPrice || product.basePrice,
      availability: "https://schema.org/InStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.ratingAvg,
      reviewCount: Math.max(1, product.ratingCount),
    },
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-32 md:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B6354] mb-6">
        <Link href="/" className="hover:text-[#12161A]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#12161A]">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-[#12161A] capitalize">
          {product.categorySlug.replace("-", " ")}
        </Link>
        <span>/</span>
        <span className="text-[#12161A] font-semibold truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Image Gallery with Zoom */}
        <div className="lg:col-span-6 space-y-4">
          <div
            onClick={() => setZoomOpen(true)}
            className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E8E2D5] bg-[#F8F5EE] relative cursor-zoom-in group"
          >
            <img
              src={product.images[activeImageIdx]?.url || product.images[0]?.url}
              alt={product.images[activeImageIdx]?.altText || product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/65 text-white text-[11px] font-medium backdrop-blur-sm">
              Click to Zoom
            </span>
            {product.discountPercent > 0 && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-bold">
                {product.discountPercent}% OFF
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={img.url + idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition shrink-0 ${
                    activeImageIdx === idx ? "border-[#D4AF37]" : "border-[#E8E2D5]"
                  }`}
                >
                  <img src={img.url} alt={img.altText} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Quantity Slabs Table */}
          <div className="bg-[#FAF7F0] p-5 rounded-2xl border border-[#E5DEC9] space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#12161A]">
              Bulk Quantity Savings Slabs
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {product.quantitySlabs.map((slab) => {
                const active = quantity >= slab.minQty;
                return (
                  <button
                    key={slab.minQty}
                    type="button"
                    onClick={() => setQuantity(slab.minQty)}
                    className={`p-3 rounded-xl border text-left transition ${
                      active
                        ? "bg-[#12161A] text-[#FDFBF7] border-[#D4AF37]"
                        : "bg-white text-[#12161A] border-[#E8E2D5] hover:border-[#B38F4D]"
                    }`}
                  >
                    <span className="text-[11px] font-bold block">{slab.minQty}+ pcs</span>
                    <span className={`text-xs font-semibold ${active ? "text-[#D4AF37]" : "text-emerald-700"}`}>
                      Save {slab.discountPercent}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Variant Selectors, Live Server Price, Pincode & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                <span>{product.ratingAvg.toFixed(1)}</span>
                <Star size={12} filled className="text-emerald-600" />
                <span>({product.ratingCount} Ratings)</span>
              </span>
              <button
                onClick={() => toggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5346] hover:text-[#12161A]"
              >
                <Heart size={16} filled={isWishlisted} className={isWishlisted ? "text-rose-500" : ""} />
                <span>{isWishlisted ? "Wishlisted" : "Wishlist"}</span>
              </button>
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#12161A] mt-3">
              {product.name}
            </h1>
            <p className="text-sm text-[#5A5346] mt-2 leading-relaxed">{product.description}</p>
          </div>

          {/* Variant Selector (Size, Paper, Finish) */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#12161A] block">
              Select Print Variant (Size • Paper • Finish)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {product.variants.map((v) => {
                const isSel = v.sku === selectedSku;
                return (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => {
                      setSelectedSku(v.sku);
                      setQuantity((q) => Math.max(v.minQty, q));
                    }}
                    className={`p-3 rounded-xl border text-left transition ${
                      isSel
                        ? "border-[#D4AF37] bg-[#FAF7F0] shadow-sm ring-1 ring-[#D4AF37]"
                        : "border-[#E8E2D5] bg-white hover:bg-[#FDFBF7]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#12161A]">
                      <span>{v.sizeLabel}</span>
                      <span>₹{v.pricePerUnit}/pc</span>
                    </div>
                    <p className="text-[11px] text-[#5A5346] mt-0.5">
                      {v.paperLabel} • {v.finishLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Input */}
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label
                htmlFor="pdp-qty"
                className="text-xs font-bold uppercase tracking-wider text-[#12161A] block mb-1"
              >
                Order Quantity (Min {activeVariant?.minQty ?? product.minQuantity})
              </label>
              <input
                id="pdp-qty"
                type="number"
                min={activeVariant?.minQty ?? product.minQuantity}
                step={product.minQuantity >= 25 ? 25 : 1}
                value={quantity}
                onChange={(e) =>
                  setQuantity(
                    Math.max(activeVariant?.minQty ?? product.minQuantity, Number(e.target.value) || 1)
                  )
                }
                className="input-atelier w-36 font-mono font-bold"
              />
            </div>
            <div className="text-xs text-[#6B6354] space-y-0.5 pt-4">
              <p>Turnaround: <strong>{product.specs.turnaround}</strong></p>
              <p>Prepress Bleed: <strong>{product.specs.bleedMm} mm included</strong></p>
            </div>
          </div>

          {/* Live Server-Calculated Price Box */}
          {serverPrice && (
            <div className="bg-[#FAF7F0] p-6 rounded-2xl border border-[#E5DEC9] space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#6B6354] block">
                    Server-Verified Subtotal (excl. GST)
                  </span>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <span className="text-3xl font-serif font-bold text-[#12161A]">
                      ₹{serverPrice.subtotalAfterSlab.toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm text-[#8C8270] line-through">
                      ₹{serverPrice.mrpTotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="font-bold text-[#12161A] block">
                    ₹{serverPrice.unitPrice} / unit
                  </span>
                  {serverPrice.slabDiscountPercent > 0 && (
                    <span className="text-emerald-700 font-semibold">
                      {serverPrice.slabDiscountPercent}% Bulk Slab Applied
                    </span>
                  )}
                </div>
              </div>

              <div className="text-[11px] text-[#5A5346] flex flex-wrap justify-between gap-2 border-t border-[#E8E2D5] pt-3">
                <span>Earn <strong>+{serverPrice.pointsEarned} Vajra Rewards</strong> pts</span>
                <span>18% GST: ₹{serverPrice.gstAmount.toLocaleString("en-IN")}</span>
              </div>

              <div className="hidden md:grid grid-cols-2 gap-3">
                {addedToBag ? (
                  <Link
                    href="/cart"
                    className="py-3.5 px-5 rounded-xl bg-[#D4AF37] text-[#12161A] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <span>Go to Cart</span>
                    <ArrowRight size={15} />
                  </Link>
                ) : (
                  <button
                    onClick={handleAddToBag}
                    className="btn-primary py-3.5 px-5 text-xs uppercase tracking-wider"
                  >
                    <ShoppingBag size={15} />
                    <span>Add to Bag</span>
                  </button>
                )}

                <Link
                  href={customizeHref}
                  className="btn-secondary py-3.5 px-5 text-xs uppercase tracking-wider"
                >
                  {product.customizerPath ? (
                    <Box size={15} className="text-[#D4AF37]" />
                  ) : product.isLaserCut ? (
                    <Scissors size={15} className="text-[#D4AF37]" />
                  ) : (
                    <Sparkles size={15} className="text-[#D4AF37]" />
                  )}
                  <span>Customize this design</span>
                </Link>
              </div>
            </div>
          )}

          {/* Pincode Serviceability & Delivery Estimate */}
          <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#12161A]">
              <Truck size={15} className="text-[#D4AF37]" />
              <span>Delivery &amp; Serviceability Check</span>
            </div>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter 6-digit PIN"
                className="input-atelier text-xs flex-1 font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#12161A] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Check
              </button>
            </form>
            {pincodeError && <p className="text-xs text-rose-600">{pincodeError}</p>}
            {pincodeInfo && (
              <div className="text-xs space-y-1 text-[#12161A] bg-[#FAF7F0] p-3 rounded-xl border border-[#E8E2D5]">
                <p className="font-semibold text-emerald-700 flex items-center gap-1.5">
                  <Check size={14} />
                  <span>
                    Deliverable to {pincodeInfo.zone.city}, {pincodeInfo.zone.state} by{" "}
                    <strong>{pincodeInfo.estimatedDelivery}</strong>
                  </span>
                </p>
                <p className="text-[11px] text-[#5A5346]">
                  Shipping fee: <strong>₹{pincodeInfo.zone.shippingFee}</strong> (Free above ₹2,000) •{" "}
                  {pincodeInfo.zone.expressAvailable ? "Express Dispatch Available" : "Standard Air Courier"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommendations: Frequently Bought Together & You May Also Like */}
      {(recs.frequentlyBoughtTogether.length > 0 || recs.youMayAlsoLike.length > 0) && (
        <section className="mt-14 pt-10 border-t border-[#E8E2D5] space-y-10">
          {recs.frequentlyBoughtTogether.length > 0 && (
            <div>
              <h2 className="text-xl font-serif font-bold text-[#12161A] mb-4">
                Frequently Bought Together
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {recs.frequentlyBoughtTogether.map((item) => (
                  <Link
                    key={item.id}
                    href={`/shop/${item.slug}`}
                    className="card-luxury rounded-2xl p-3 flex items-center gap-3 bg-white"
                  >
                    <img
                      src={item.images[0]?.url || ""}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-serif font-bold text-xs text-[#12161A] line-clamp-2">
                        {item.name}
                      </p>
                      <p className="text-xs font-semibold text-[#B38F4D] mt-1">
                        From ₹{item.basePrice}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {recs.youMayAlsoLike.length > 0 && (
            <div>
              <h2 className="text-xl font-serif font-bold text-[#12161A] mb-4">
                You May Also Like
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {recs.youMayAlsoLike.map((item) => (
                  <Link
                    key={item.id}
                    href={`/shop/${item.slug}`}
                    className="card-luxury rounded-2xl overflow-hidden bg-white"
                  >
                    <img
                      src={item.images[0]?.url || ""}
                      alt={item.name}
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <div className="p-3.5">
                      <p className="font-serif font-bold text-sm text-[#12161A] line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs font-semibold text-[#5A5346] mt-1">
                        Starting ₹{item.basePrice}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="mt-10 pt-8 border-t border-[#E8E2D5]">
          <h2 className="text-lg font-serif font-bold text-[#12161A] mb-4">Recently Viewed</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {recentlyViewed.map((rv) => (
              <Link
                key={rv.slug}
                href={`/shop/${rv.slug}`}
                className="w-48 shrink-0 bg-white rounded-xl border border-[#E8E2D5] overflow-hidden hover:border-[#D4AF37] transition"
              >
                <img src={rv.imageUrl} alt={rv.name} className="w-full h-28 object-cover" />
                <div className="p-2.5">
                  <p className="text-xs font-serif font-bold text-[#12161A] line-clamp-1">{rv.name}</p>
                  <p className="text-[11px] text-[#6B6354]">From ₹{rv.basePrice}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Verified Buyer Reviews & Histogram */}
      <section className="mt-14 pt-10 border-t border-[#E8E2D5]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#B38F4D]">
                Verified Buyer Feedback
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12161A] mt-1">
                Ratings &amp; Reviews
              </h2>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-4xl font-serif font-bold text-[#12161A]">
                  {product.ratingAvg.toFixed(1)}
                </span>
                <div>
                  <div className="flex text-[#D4AF37]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={15} filled />
                    ))}
                  </div>
                  <p className="text-xs text-[#6B6354] mt-0.5">{reviews.length} Reviews</p>
                </div>
              </div>

              <div className="space-y-1.5">
                {histogram.map((row) => {
                  const pct = reviews.length
                    ? Math.round((row.count / reviews.length) * 100)
                    : 0;
                  return (
                    <div key={row.star} className="flex items-center gap-2 text-xs">
                      <span className="w-8 text-[#5A5346] font-mono">{row.star}★</span>
                      <div className="flex-1 h-2 rounded-full bg-[#F3EFE6] overflow-hidden">
                        <div className="h-full bg-[#D4AF37]" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-8 text-right text-[#6B6354]">{row.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Write a Review Form */}
            <form
              onSubmit={handleSubmitReview}
              className="bg-[#FAF7F0] p-5 rounded-2xl border border-[#E5DEC9] space-y-3"
            >
              <h3 className="font-serif font-bold text-sm text-[#12161A]">Write a Review</h3>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your Name"
                className="input-atelier text-xs"
              />
              <input
                type="text"
                required
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Headline (e.g. Crisp foil & fast delivery)"
                className="input-atelier text-xs"
              />
              <div className="flex items-center gap-2 text-xs">
                <span>Rating:</span>
                {[1, 2, 3, 4, 5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRevRating(r)}
                    className="text-[#D4AF37]"
                    aria-label={`Rate ${r} stars`}
                  >
                    <Star size={16} filled={r <= revRating} />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share details on paper quality, print sharpness, and packaging..."
                className="input-atelier text-xs"
              />
              <input
                type="url"
                value={revPhotoUrl}
                onChange={(e) => setRevPhotoUrl(e.target.value)}
                placeholder="Optional photo URL (https://...)"
                className="input-atelier text-xs"
              />
              <button
                type="submit"
                disabled={revSubmitting}
                className="btn-primary px-4 py-2.5 text-xs uppercase tracking-wider"
              >
                {revSubmitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-[#E8E2D5] text-center text-xs text-[#6B6354]">
                No reviews yet. Be the first verified customer to review this product!
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white p-5 rounded-2xl border border-[#E8E2D5] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[11px] font-bold">
                        {rev.rating} ★
                      </span>
                      <span className="font-serif font-bold text-sm text-[#12161A]">
                        {rev.title}
                      </span>
                    </div>
                    {rev.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <ShieldCheck size={11} /> Verified Buyer
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5A5346] leading-relaxed">{rev.comment}</p>
                  {rev.photoUrls.length > 0 && (
                    <div className="flex gap-2 pt-1">
                      {rev.photoUrls.map((url) => (
                        <img
                          key={url}
                          src={url}
                          alt="Customer upload"
                          className="w-16 h-16 rounded-lg object-cover border border-[#E8E2D5]"
                        />
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-[#E8E2D5]/60 text-[11px] text-[#6B6354]">
                    <span>
                      {rev.authorName} •{" "}
                      {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleHelpfulVote(rev.id)}
                      className="px-2.5 py-1 rounded-md border border-[#DCD5C5] hover:bg-[#FAF7F0] text-[#12161A] font-semibold"
                    >
                      Helpful ({rev.helpfulCount})
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Sticky Mobile Add-to-Bag Bar */}
      <div className="fixed bottom-14 inset-x-0 z-30 md:hidden bg-white/95 backdrop-blur-md border-t border-[#E5DEC9] px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <span className="text-[10px] uppercase text-[#6B6354] block">Total ({quantity} pcs)</span>
          <span className="font-serif font-bold text-lg text-[#12161A]">
            ₹{(serverPrice?.subtotalAfterSlab ?? product.basePrice * quantity).toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex gap-2">
          <Link href={customizeHref} className="btn-secondary px-3 py-2.5 text-xs">
            Customize
          </Link>
          {addedToBag ? (
            <Link
              href="/cart"
              className="px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#12161A] text-xs font-bold uppercase"
            >
              Go to Bag →
            </Link>
          ) : (
            <button onClick={handleAddToBag} className="btn-primary px-4 py-2.5 text-xs uppercase">
              Add to Bag
            </button>
          )}
        </div>
      </div>

      {/* Image Zoom Lightbox Modal */}
      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute top-4 right-4 p-2 rounded-full bg-white text-[#12161A]"
          >
            <X size={20} />
          </button>
          <img
            src={product.images[activeImageIdx]?.url || product.images[0]?.url}
            alt={product.name}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
