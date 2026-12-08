"use client";

import React, { Suspense, useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ShopCategoryItem, ShopProductItem } from "@/lib/shopCatalogData";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCartStore } from "@/store/useCartStore";
import { useBagUiStore } from "@/store/useBagUiStore";
import {
  Search,
  Heart,
  Star,
  ShoppingBag,
  ArrowRight,
  Sliders,
  X,
} from "@/components/ui/icons";

const RECENT_SEARCHES_KEY = "printcraft_recent_searches";

function ShopCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [categories, setCategories] = useState<ShopCategoryItem[]>([]);
  const [products, setProducts] = useState<ShopProductItem[]>([]);
  const [facets, setFacets] = useState<{ papers: string[]; finishes: string[]; sizes: string[] }>({
    papers: [],
    finishes: [],
    sizes: [],
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Search & autosuggest
  const [searchText, setSearchText] = useState(searchParams.get("q") || "");
  const [suggestions, setSuggestions] = useState<
    Array<{ slug: string; name: string; categorySlug: string; basePrice: number; imageUrl: string }>
  >([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
      return Array.isArray(saved) ? saved.slice(0, 5) : [];
    } catch {
      return [];
    }
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const { wishlistIds, toggleWishlist } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useBagUiStore((s) => s.openDrawer);

  // Read URL filters
  const activeCategory = searchParams.get("category") || "all";
  const activePaper = searchParams.get("paper") || "";
  const activeFinish = searchParams.get("finish") || "";
  const activeSize = searchParams.get("size") || "";
  const activeMinPrice = searchParams.get("minPrice") || "";
  const activeMaxPrice = searchParams.get("maxPrice") || "";
  const activeMinRating = searchParams.get("minRating") || "";
  const activeSort = searchParams.get("sort") || "popularity";
  const activePage = Number(searchParams.get("page") || "1");

  // Fetch catalog products whenever URL params change
  useEffect(() => {
    let active = true;
    const qs = searchParams.toString();
    Promise.resolve()
      .then(() => {
        if (!active) return null;
        setLoading(true);
        setErrorMsg(null);
        return fetch(`/api/shop/products${qs ? `?${qs}` : ""}`);
      })
      .then((r) => (r ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (!data.success) {
          setErrorMsg(data.error || "Failed to load catalog");
          return;
        }
        setCategories(data.categories || []);
        setProducts(data.products || []);
        setFacets(data.facets || { papers: [], finishes: [], sizes: [] });
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => {
        if (active) setErrorMsg("Network error loading catalog.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  // Autosuggest fetch
  useEffect(() => {
    const trimmed = searchText.trim();
    if (!trimmed) return;
    const timer = setTimeout(() => {
      fetch(`/api/shop/products?suggest=1&q=${encodeURIComponent(trimmed)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.success) setSuggestions(d.suggestions || []);
        })
        .catch(() => {});
    }, 180);
    return () => clearTimeout(timer);
  }, [searchText]);

  const visibleSuggestions = searchText.trim() ? suggestions : [];

  const updateUrlParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (!v || v === "all") next.delete(k);
        else next.set(k, v);
      });
      if (!("page" in updates)) {
        next.delete("page");
      }
      router.push(`/shop${next.toString() ? `?${next.toString()}` : ""}`);
    },
    [router, searchParams]
  );

  const commitSearch = (term: string) => {
    const clean = term.trim();
    setShowSuggest(false);
    if (clean) {
      const updated = [clean, ...recentSearches.filter((s) => s !== clean)].slice(0, 5);
      setRecentSearches(updated);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
    updateUrlParams({ q: clean || null });
  };

  const handleQuickAdd = (prod: ShopProductItem) => {
    const v = prod.variants[0];
    addItem({
      productId: prod.id,
      productName: prod.name,
      productImage: prod.images[0]?.url || "",
      category: prod.categorySlug.toUpperCase(),
      quantity: prod.minQuantity,
      unitPrice: v ? v.pricePerUnit : prod.basePrice,
      totalPrice: (v ? v.pricePerUnit : prod.basePrice) * prod.minQuantity,
      selectedOptions: v
        ? { size: v.sizeLabel, paper: v.paperLabel, finish: v.finishLabel }
        : {},
    });
    setAddedIds((prev) => ({ ...prev, [prod.id]: true }));
    openDrawer("BAG");
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-24">
      {/* Header & Search Bar with Autosuggest */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#B38F4D]">
            Vajra Prints Digital Storefront
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#12161A] mt-0.5">
            Print &amp; Packaging Catalog
          </h1>
        </div>

        {/* Search Input + Autosuggest */}
        <div className="relative w-full lg:w-96 z-20">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitSearch(searchText);
            }}
            className="relative"
          >
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6354]" />
            <input
              type="text"
              aria-label="Search print products"
              value={searchText}
              onFocus={() => setShowSuggest(true)}
              onChange={(e) => {
                setSearchText(e.target.value);
                setShowSuggest(true);
              }}
              placeholder="Search wedding cards, visiting cards, laser..."
              className="input-atelier pl-10 pr-9 py-2.5 text-xs rounded-full"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText("");
                  commitSearch("");
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6354] hover:text-[#12161A]"
              >
                <X size={14} />
              </button>
            )}
          </form>

          {showSuggest && (visibleSuggestions.length > 0 || recentSearches.length > 0) && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#E5DEC9] rounded-2xl shadow-xl overflow-hidden">
              {visibleSuggestions.length > 0 && (
                <div className="p-2">
                  <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8C8270] block">
                    Suggestions
                  </span>
                  {visibleSuggestions.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/shop/${s.slug}`}
                      onClick={() => setShowSuggest(false)}
                      className="flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-[#FAF7F0] transition"
                    >
                      <img src={s.imageUrl} alt={s.name} className="w-8 h-8 rounded object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#12161A] truncate">{s.name}</p>
                        <p className="text-[10px] text-[#6B6354]">From ₹{s.basePrice}/unit</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              {recentSearches.length > 0 && (
                <div className="p-2 border-t border-[#E8E2D5] bg-[#FAF7F0]">
                  <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8C8270] block">
                    Recent Searches
                  </span>
                  <div className="flex flex-wrap gap-1.5 px-2 py-1">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setSearchText(term);
                          commitSearch(term);
                        }}
                        className="px-2.5 py-1 rounded-full bg-white border border-[#DCD5C5] text-[11px] text-[#12161A] hover:border-[#D4AF37]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Category Chips Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 border-b border-[#E8E2D5]">
        <button
          onClick={() => updateUrlParams({ category: null })}
          className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            activeCategory === "all"
              ? "bg-[#12161A] text-[#FDFBF7] shadow-sm"
              : "bg-[#F3EFE6] text-[#5A5346] hover:bg-[#ECE6D8]"
          }`}
        >
          All Print Goods
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            onClick={() => updateUrlParams({ category: cat.slug })}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              activeCategory === cat.slug
                ? "bg-[#12161A] text-[#FDFBF7] shadow-sm"
                : "bg-[#F3EFE6] text-[#5A5346] hover:bg-[#ECE6D8]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Toolbar: Results Count + Mobile Filter Toggle + Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="lg:hidden btn-secondary px-3.5 py-2 text-xs"
          >
            <Sliders size={14} />
            <span>Filters</span>
          </button>
          <p className="text-xs text-[#5A5346]">
            Showing <strong>{products.length}</strong> of <strong>{pagination.total}</strong> print products
          </p>
        </div>

        <select
          aria-label="Sort products"
          value={activeSort}
          onChange={(e) => updateUrlParams({ sort: e.target.value })}
          className="px-3.5 py-2 rounded-lg border border-[#DCD5C5] bg-white text-xs font-semibold text-[#12161A]"
        >
          <option value="popularity">Sort by: Popularity</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="newest">Newest Arrivals</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-5 ${
            mobileFiltersOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] space-y-5">
            <div className="flex items-center justify-between border-b border-[#E8E2D5] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#12161A]">
                Filters
              </span>
              <button
                onClick={() => router.push("/shop")}
                className="text-[11px] font-semibold text-[#B38F4D] hover:underline"
              >
                Clear All
              </button>
            </div>

            {/* Price Range */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B6354] block mb-2">
                Unit Price Range
              </label>
              <div className="space-y-1.5 text-xs">
                {[
                  { label: "All Prices", min: null, max: null },
                  { label: "Under ₹30 / unit", min: null, max: "30" },
                  { label: "₹30 – ₹250 / unit", min: "30", max: "250" },
                  { label: "₹250+ (Boxes & Plates)", min: "250", max: null },
                ].map((r) => {
                  const selected =
                    (activeMinPrice || "") === (r.min || "") &&
                    (activeMaxPrice || "") === (r.max || "");
                  return (
                    <button
                      key={r.label}
                      onClick={() => updateUrlParams({ minPrice: r.min, maxPrice: r.max })}
                      className={`w-full text-left px-3 py-1.5 rounded-lg transition ${
                        selected
                          ? "bg-[#12161A] text-white font-semibold"
                          : "text-[#5A5346] hover:bg-[#FAF7F0]"
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Paper Filter */}
            <div>
              <label
                htmlFor="filter-paper"
                className="text-[11px] font-bold uppercase tracking-wider text-[#6B6354] block mb-2"
              >
                Paper / Material
              </label>
              <select
                id="filter-paper"
                value={activePaper}
                onChange={(e) => updateUrlParams({ paper: e.target.value || null })}
                className="input-atelier text-xs"
              >
                <option value="">All Papers &amp; Materials</option>
                {facets.papers.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Finish Filter */}
            <div>
              <label
                htmlFor="filter-finish"
                className="text-[11px] font-bold uppercase tracking-wider text-[#6B6354] block mb-2"
              >
                Finish / Foil
              </label>
              <select
                id="filter-finish"
                value={activeFinish}
                onChange={(e) => updateUrlParams({ finish: e.target.value || null })}
                className="input-atelier text-xs"
              >
                <option value="">All Finishes</option>
                {facets.finishes.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            {/* Size Filter */}
            <div>
              <label
                htmlFor="filter-size"
                className="text-[11px] font-bold uppercase tracking-wider text-[#6B6354] block mb-2"
              >
                Dimensions / Size
              </label>
              <select
                id="filter-size"
                value={activeSize}
                onChange={(e) => updateUrlParams({ size: e.target.value || null })}
                className="input-atelier text-xs"
              >
                <option value="">All Sizes</option>
                {facets.sizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6354] block mb-2">
                Customer Rating
              </span>
              <div className="flex gap-2">
                {["4.5", "4.8"].map((rating) => (
                  <button
                    key={rating}
                    onClick={() =>
                      updateUrlParams({ minRating: activeMinRating === rating ? null : rating })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      activeMinRating === rating
                        ? "bg-[#12161A] text-white border-[#12161A]"
                        : "bg-white text-[#5A5346] border-[#DCD5C5]"
                    }`}
                  >
                    {rating}★ &amp; above
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {errorMsg ? (
            <div className="p-8 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm text-center">
              {errorMsg}
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-80 rounded-2xl skeleton-shimmer" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E8E2D5] p-12 text-center space-y-3">
              <p className="font-serif font-bold text-xl text-[#12161A]">
                No print products match your filters
              </p>
              <p className="text-xs text-[#5A5346]">
                Try clearing some filters or searching for wedding cards, visiting cards, or acrylic plates.
              </p>
              <button
                onClick={() => router.push("/shop")}
                className="btn-primary px-5 py-2.5 text-xs uppercase tracking-wider"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((prod) => {
                  const wishlisted = mounted && wishlistIds.includes(prod.id);
                  return (
                    <div
                      key={prod.id}
                      className="card-luxury rounded-2xl overflow-hidden flex flex-col justify-between bg-white"
                    >
                      <div>
                        <div className="aspect-[4/3] relative overflow-hidden bg-[#F8F5EE] group">
                          <Link href={`/shop/${prod.slug}`}>
                            <img
                              src={prod.images[0]?.url || ""}
                              alt={prod.images[0]?.altText || prod.name}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            />
                          </Link>

                          <button
                            type="button"
                            onClick={() => toggleWishlist(prod.id)}
                            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                            className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-[#E8E2D5] flex items-center justify-center hover:scale-110 transition shadow-sm"
                          >
                            <Heart
                              size={15}
                              filled={wishlisted}
                              className={wishlisted ? "text-rose-500" : "text-[#5A5346]"}
                            />
                          </button>

                          {prod.discountPercent > 0 && (
                            <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider">
                              {prod.discountPercent}% OFF
                            </span>
                          )}

                          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/95 text-[#12161A] text-[11px] font-bold shadow-xs">
                            <span>{prod.ratingAvg.toFixed(1)}</span>
                            <Star size={11} filled className="text-emerald-600" />
                            <span className="text-[#6B6354] font-normal">({prod.ratingCount})</span>
                          </span>
                        </div>

                        <div className="p-4">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C8270]">
                            {prod.categorySlug.replace("-", " ")}
                          </span>
                          <h2 className="font-serif font-bold text-base text-[#12161A] mt-0.5 line-clamp-1">
                            <Link href={`/shop/${prod.slug}`} className="hover:text-[#B38F4D]">
                              {prod.name}
                            </Link>
                          </h2>
                          <p className="text-xs text-[#5A5346] mt-1 line-clamp-2">
                            {prod.description}
                          </p>

                          <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-base font-serif font-bold text-[#12161A]">
                              Starting ₹{prod.basePrice.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xs text-[#8C8270] line-through">
                              ₹{prod.mrpPrice.toLocaleString("en-IN")}
                            </span>
                            <span className="text-[10px] text-[#6B6354]">/ unit</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-2 border-t border-[#E8E2D5]/70 flex items-center justify-between gap-2">
                        {addedIds[prod.id] ? (
                          <Link
                            href="/cart"
                            className="flex-1 py-2 px-3 rounded-lg bg-[#D4AF37] text-[#12161A] text-xs font-bold uppercase tracking-wider text-center inline-flex items-center justify-center gap-1"
                          >
                            <span>Go to Bag</span>
                            <ArrowRight size={13} />
                          </Link>
                        ) : (
                          <button
                            onClick={() => handleQuickAdd(prod)}
                            className="flex-1 py-2 px-3 rounded-lg bg-[#12161A] text-[#FDFBF7] text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition inline-flex items-center justify-center gap-1.5"
                          >
                            <ShoppingBag size={13} />
                            <span>Add to Bag</span>
                          </button>
                        )}
                        <Link
                          href={`/shop/${prod.slug}`}
                          className="py-2 px-3 rounded-lg border border-[#DCD5C5] text-xs font-semibold text-[#12161A] hover:bg-[#FAF7F0] transition"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    disabled={activePage <= 1}
                    onClick={() => updateUrlParams({ page: String(activePage - 1) })}
                    className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-semibold text-[#5A5346] px-3">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    disabled={activePage >= pagination.totalPages}
                    onClick={() => updateUrlParams({ page: String(activePage + 1) })}
                    className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="h-80 rounded-2xl skeleton-shimmer" />
          <div className="h-80 rounded-2xl skeleton-shimmer" />
          <div className="h-80 rounded-2xl skeleton-shimmer" />
        </div>
      }
    >
      <ShopCatalogContent />
    </Suspense>
  );
}
