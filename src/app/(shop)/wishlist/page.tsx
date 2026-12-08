"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCartStore } from "@/store/useCartStore";
import { useBagUiStore } from "@/store/useBagUiStore";
import { SHOP_PRODUCTS } from "@/lib/shopCatalogData";
import { INITIAL_PRODUCTS } from "@/lib/mockData";
import { Heart, ShoppingBag, X, Star } from "@/components/ui/icons";

export default function WishlistPage() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const { wishlistIds, removeFromWishlist } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useBagUiStore((s) => s.openDrawer);

  if (!mounted) {
    return (
      <div className="min-h-[60vh] max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="h-72 rounded-2xl skeleton-shimmer" />
        <div className="h-72 rounded-2xl skeleton-shimmer" />
        <div className="h-72 rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  const savedShop = SHOP_PRODUCTS.filter((p) => wishlistIds.includes(p.id)).map((p) => {
    const defaultOptions: Record<string, string> = p.variants[0]
      ? {
          size: p.variants[0].sizeLabel,
          paper: p.variants[0].paperLabel,
          finish: p.variants[0].finishLabel,
        }
      : {};
    return {
      id: p.id,
      slug: `/shop/${p.slug}`,
      name: p.name,
      imageUrl: p.images[0]?.url || "",
      basePrice: p.basePrice,
      mrpPrice: p.mrpPrice,
      minQuantity: p.minQuantity,
      category: p.categorySlug.toUpperCase(),
      ratingAvg: p.ratingAvg,
      defaultOptions,
    };
  });

  const savedLegacy = INITIAL_PRODUCTS.filter((p) => wishlistIds.includes(p.id)).map((p) => {
    const defaultOptions: Record<string, string> = {};
    return {
      id: p.id,
      slug: `/products/${p.slug}`,
      name: p.name,
      imageUrl: p.imageUrl,
      basePrice: p.basePrice,
      mrpPrice: Math.round(p.basePrice * 1.2),
      minQuantity: p.minQuantity,
      category: p.category,
      ratingAvg: 4.9,
      defaultOptions,
    };
  });

  const items = [...savedShop, ...savedLegacy];

  const handleMoveToBag = (item: (typeof items)[number]) => {
    addItem({
      productId: item.id,
      productName: item.name,
      productImage: item.imageUrl,
      category: item.category,
      quantity: item.minQuantity,
      unitPrice: item.basePrice,
      totalPrice: item.basePrice * item.minQuantity,
      selectedOptions: item.defaultOptions,
    });
    removeFromWishlist(item.id);
    openDrawer("BAG");
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-24">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E8E2D5]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#B38F4D]">
            Saved Collection
          </span>
          <h1 className="text-3xl font-serif font-bold text-[#12161A] mt-0.5">
            My Wishlist ({items.length})
          </h1>
        </div>
        <Link href="/shop" className="btn-secondary px-4 py-2 text-xs">
          Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-14 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#FAF7F0] border border-[#E5DEC9] flex items-center justify-center mx-auto text-[#D4AF37]">
            <Heart size={28} />
          </div>
          <h2 className="font-serif font-bold text-2xl text-[#12161A]">
            Your Wishlist is Empty
          </h2>
          <p className="text-xs text-[#5A5346]">
            Save wedding cards, visiting cards, metallic name plates, or custom boxes here while browsing.
          </p>
          <Link
            href="/shop"
            className="btn-primary px-6 py-3 text-xs uppercase tracking-wider"
          >
            Explore Print Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-[#E8E2D5] overflow-hidden flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="aspect-[4/3] relative bg-[#F8F5EE]">
                  <Link href={item.slug}>
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <button
                    onClick={() => removeFromWishlist(item.id)}
                    aria-label={`Remove ${item.name} from wishlist`}
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/95 border border-[#E8E2D5] flex items-center justify-center text-neutral-500 hover:text-red-600"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 mb-1">
                    <span>{item.ratingAvg}</span>
                    <Star size={11} filled />
                  </div>
                  <Link
                    href={item.slug}
                    className="font-serif font-bold text-sm text-[#12161A] line-clamp-1 hover:text-[#B38F4D]"
                  >
                    {item.name}
                  </Link>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="font-serif font-bold text-base text-[#12161A]">
                      ₹{item.basePrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-[#8C8270] line-through">
                      ₹{item.mrpPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-4 pt-0">
                <button
                  onClick={() => handleMoveToBag(item)}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#12161A] text-[#FDFBF7] text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition inline-flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag size={13} />
                  <span>Move to Bag</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
