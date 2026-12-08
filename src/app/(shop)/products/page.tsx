"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { INITIAL_PRODUCTS, Product } from "@/lib/mockData";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCartStore } from "@/store/useCartStore";
import { useBagUiStore } from "@/store/useBagUiStore";
import {
  Sparkles,
  ChevronRight,
  Box,
  Scissors,
  Check,
  Search,
  Heart,
  ShoppingBag,
  ArrowRight,
} from "@/components/ui/icons";

export default function ProductsCatalogPage() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"FEATURED" | "PRICE_ASC" | "PRICE_DESC">("FEATURED");
  const [recentlyAddedIds, setRecentlyAddedIds] = useState<Record<string, boolean>>({});

  const { wishlistIds, toggleWishlist } = useWishlistStore();
  const addItem = useCartStore((state) => state.addItem);
  const openDrawer = useBagUiStore((state) => state.openDrawer);

  const categories = [
    { label: "All Offerings", value: "ALL" },
    { label: "Wedding Cards & Envelopes", value: "WEDDING_CARD" },
    { label: "Laser & Name Plates", value: "LASER_CUTTING" },
    { label: "Visiting Cards", value: "VISITING_CARD" },
    { label: "Certificates & Brochures", value: "BOOK_COVER" },
    { label: "3D Packaging Boxes", value: "CUSTOM_BOX" },
  ];

  const filteredProducts = INITIAL_PRODUCTS.filter((product) => {
    const matchesCategory =
      selectedCategory === "ALL" || product.category === selectedCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === "PRICE_ASC") return a.basePrice - b.basePrice;
    if (sortBy === "PRICE_DESC") return b.basePrice - a.basePrice;
    return 0;
  });

  const handleQuickAdd = (prod: Product) => {
    const defaultOptions: Record<string, string> = {};
    prod.options.forEach((opt) => {
      if (opt.choices.length > 0) defaultOptions[opt.type] = opt.choices[0].value;
    });
    addItem({
      productId: prod.id,
      productName: prod.name,
      productImage: prod.imageUrl,
      category: prod.category,
      quantity: prod.minQuantity,
      unitPrice: prod.basePrice,
      totalPrice: prod.basePrice * prod.minQuantity,
      selectedOptions: defaultOptions,
    });
    setRecentlyAddedIds((prev) => ({ ...prev, [prod.id]: true }));
    openDrawer("BAG");
  };

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Catalog Header */}
      <div className="max-w-3xl mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#12161A]/5 border border-[#12161A]/10 text-xs font-semibold uppercase tracking-wider text-[#12161A] mb-3">
          <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
          <span>Vajra Prints Catalog · Cottonpet, Bengaluru</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#12161A] tracking-tight">
          Wedding Cards, Laser Engraving & Name Plates
        </h1>
        <p className="mt-3 text-base text-[#5A5346] leading-relaxed">
          Prop. Gangadhara / Ganesh. Browse our offerings for Wedding Cards & Customized Envelopes,
          Laser Engraving & Cutting, Custom Name Plates (Gold, Silver, Copper, Pink),
          Visiting Cards, Event Invitations, Certificates, & Brochures.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-10 pb-6 border-b border-[#E8E2D5]">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition ${
                selectedCategory === cat.value
                  ? "bg-[#12161A] text-[#FDFBF7] shadow-sm font-semibold"
                  : "bg-[#F3EFE6] text-[#5A5346] hover:bg-[#ECE6D8]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C8270]"
            />
            <input
              type="text"
              aria-label="Search print products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search print products..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-[#DCD5C5] text-xs focus:outline-none focus:border-[#12161A] bg-white"
            />
          </div>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "FEATURED" | "PRICE_ASC" | "PRICE_DESC")}
            className="px-3.5 py-2 rounded-full border border-[#DCD5C5] text-xs font-semibold bg-white text-[#12161A] focus:outline-none focus:border-[#12161A]"
          >
            <option value="FEATURED">Sort: Featured</option>
            <option value="PRICE_ASC">Price: Low to High</option>
            <option value="PRICE_DESC">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProducts.map((prod) => (
          <div
            key={prod.id}
            className="card-luxury rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] overflow-hidden relative group">
                <img
                  src={prod.imageUrl}
                  alt={prod.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <button
                  onClick={() => toggleWishlist(prod.id)}
                  aria-label={
                    mounted && wishlistIds.includes(prod.id)
                      ? `Remove ${prod.name} from wishlist`
                      : `Save ${prod.name} to wishlist`
                  }
                  className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-[#E8E2D5] flex items-center justify-center text-[#12161A] hover:scale-110 transition shadow-sm"
                >
                  <Heart
                    size={15}
                    filled={mounted && wishlistIds.includes(prod.id)}
                    className={mounted && wishlistIds.includes(prod.id) ? "text-rose-500" : "text-[#5A5346]"}
                  />
                </button>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#12161A]/85 text-[#FDFBF7] text-[11px] font-medium backdrop-blur-sm">
                  Starting ₹{prod.basePrice}
                </span>
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-white/90 text-[#12161A] text-[11px] font-semibold backdrop-blur-sm">
                  {prod.specs.widthMm} x {prod.specs.heightMm} mm
                </span>
              </div>

              <div className="p-6">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8270]">
                  {prod.category.replace("_", " ")}
                </span>
                <h3 className="text-xl font-serif font-bold text-[#12161A] mt-1">
                  <Link
                    href={`/products/${prod.slug}`}
                    className="hover:text-[#8C8270] transition"
                  >
                    {prod.name}
                  </Link>
                </h3>
                <p className="text-xs text-[#5A5346] mt-2 leading-relaxed">
                  {prod.description}
                </p>

                {/* Key Options Available */}
                <div className="mt-4 pt-3 border-t border-[#E8E2D5]/70 space-y-1.5 text-xs text-[#736A58]">
                  {prod.options.map((opt) => (
                    <div key={opt.id} className="flex items-center gap-1.5">
                      <Check size={14} className="text-[#D4AF37]" />
                      <span>
                        <strong>{opt.name}:</strong>{" "}
                        {opt.choices.map((c) => c.label).slice(0, 3).join(", ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E2D5]/70 mt-4">
              {recentlyAddedIds[prod.id] ? (
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D4AF37] text-[#12161A] rounded-md text-xs font-bold uppercase tracking-wider hover:bg-amber-400 transition"
                >
                  <span>Go to Cart</span>
                  <ArrowRight size={13} />
                </Link>
              ) : (
                <button
                  onClick={() => handleQuickAdd(prod)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF7F0] hover:bg-[#ECE6D8] text-[#12161A] border border-[#DCD5C5] rounded-md text-xs font-semibold uppercase tracking-wider transition"
                >
                  <ShoppingBag size={13} />
                  <span>Add to Bag</span>
                </button>
              )}

              {prod.isLaserCut ? (
                <Link
                  href="/laser-cutting"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#12161A] text-white rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition"
                >
                  <Scissors size={14} />
                  <span>Configure Laser</span>
                </Link>
              ) : prod.category === "CUSTOM_BOX" ? (
                <Link
                  href="/customizer/box"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#12161A] text-white rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition"
                >
                  <Box size={14} />
                  <span>3D Wrapper</span>
                </Link>
              ) : (
                <Link
                  href={`/editor?category=${prod.category}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#12161A] text-white rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition"
                >
                  <Sparkles size={14} className="text-[#D4AF37]" />
                  <span>Design in Studio</span>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

