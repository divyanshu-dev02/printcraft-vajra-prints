"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { DealBannerItem } from "@/lib/shopCatalogData";
import { SHOP_CATEGORIES, SHOP_PRODUCTS } from "@/lib/shopCatalogData";
import {
  Sparkles,
  ChevronRight,
  Star,
  Clock,
  Box,
  Scissors,
  Layers,
  ArrowRight,
} from "@/components/ui/icons";

export default function MyntraHomeShowcase() {
  const [deals, setDeals] = useState<DealBannerItem[]>([]);
  const [heroIdx, setHeroIdx] = useState(0);
  const [countdown, setCountdown] = useState("17h : 59m : 42s");

  useEffect(() => {
    fetch("/api/shop/deals")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.deals)) {
          setDeals(d.deals);
        }
      })
      .catch(() => {});
  }, []);

  const heroBanners = deals.filter((d) => d.placement === "HERO");
  const dealOfDay = deals.find((d) => d.placement === "DEAL_OF_DAY");
  const festivalDeals = deals.filter((d) => d.placement === "FESTIVAL");

  // Auto-advance hero carousel
  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  // Countdown timer for Deal of the Day
  useEffect(() => {
    if (!dealOfDay?.endsAt) return;
    const endMs = new Date(dealOfDay.endsAt).getTime();
    const tick = () => {
      const diff = Math.max(0, endMs - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${String(h).padStart(2, "0")}h : ${String(m).padStart(2, "0")}m : ${String(s).padStart(2, "0")}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [dealOfDay?.endsAt]);

  const activeHero = heroBanners[heroIdx];
  const trendingProducts = SHOP_PRODUCTS.filter((p) => p.isTrending).slice(0, 4);

  return (
    <div className="space-y-14 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* 1. Myntra-Style Hero Carousel */}
      {activeHero && (
        <section aria-label="Featured promotions" className="relative rounded-3xl overflow-hidden bg-[#12161A] text-[#FDFBF7] border border-[#D4AF37]/30 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-5">
              {activeHero.badge && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold uppercase tracking-wider">
                  <Sparkles size={13} />
                  <span>{activeHero.badge}</span>
                </span>
              )}
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white leading-tight">
                {activeHero.title}
              </h2>
              <p className="text-sm text-[#C2B8A3] max-w-xl leading-relaxed">
                {activeHero.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={activeHero.ctaHref}
                  className="px-6 py-3 rounded-xl bg-[#D4AF37] text-[#12161A] font-bold text-xs uppercase tracking-wider hover:bg-amber-400 transition inline-flex items-center gap-2"
                >
                  <span>{activeHero.ctaText}</span>
                  <ArrowRight size={15} />
                </Link>
                {activeHero.discountTag && (
                  <span className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-mono font-bold text-[#D4AF37]">
                    {activeHero.discountTag}
                  </span>
                )}
              </div>
              {heroBanners.length > 1 && (
                <div className="flex gap-2 pt-2">
                  {heroBanners.map((b, idx) => (
                    <button
                      key={b.id}
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === heroIdx ? "w-8 bg-[#D4AF37]" : "w-2 bg-white/30"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
            {activeHero.imageUrl && (
              <div className="lg:col-span-5 h-60 lg:h-80 relative">
                <img
                  src={activeHero.imageUrl}
                  alt={activeHero.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#12161A] via-transparent to-transparent lg:block hidden" />
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. Category Icons Row */}
      <section aria-labelledby="shop-cats-heading">
        <div className="flex items-center justify-between mb-5">
          <h2 id="shop-cats-heading" className="text-xl sm:text-2xl font-serif font-bold text-[#12161A]">
            Shop by Print Category
          </h2>
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-wider text-[#B38F4D] hover:underline inline-flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {SHOP_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-2xl p-3 border border-[#E8E2D5] hover:border-[#D4AF37] transition text-center shadow-2xs"
            >
              <div className="aspect-square rounded-xl overflow-hidden bg-[#F8F5EE] mb-2">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <span className="text-xs font-semibold text-[#12161A] group-hover:text-[#B38F4D] block line-clamp-1">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Deals Strip (Deal of the Day + Festival Banner) */}
      {(dealOfDay || festivalDeals.length > 0) && (
        <section aria-label="Deals of the Day" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {dealOfDay && (
            <div className="rounded-2xl bg-gradient-to-r from-[#12161A] to-[#232931] text-white p-6 border border-[#D4AF37]/40 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider">
                  {dealOfDay.badge || "Deal of the Day"}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#D4AF37] font-bold">
                  <Clock size={14} />
                  <span>Ends in {countdown}</span>
                </span>
              </div>
              <div>
                <h3 className="text-xl font-serif font-bold">{dealOfDay.title}</h3>
                <p className="text-xs text-[#C2B8A3] mt-1">{dealOfDay.subtitle}</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#D4AF37]">
                  {dealOfDay.discountTag}
                </span>
                <Link
                  href={dealOfDay.ctaHref}
                  className="px-4 py-2 rounded-lg bg-[#D4AF37] text-[#12161A] text-xs font-bold uppercase tracking-wider hover:bg-amber-400 transition"
                >
                  {dealOfDay.ctaText}
                </Link>
              </div>
            </div>
          )}

          {festivalDeals[0] && (
            <div className="rounded-2xl bg-[#FAF7F0] p-6 border border-[#D4AF37]/50 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-[#12161A] text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider">
                  {festivalDeals[0].badge || "Festival Special"}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700">
                  {festivalDeals[0].discountTag}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-serif font-bold text-[#12161A]">
                  {festivalDeals[0].title}
                </h3>
                <p className="text-xs text-[#5A5346] mt-1">{festivalDeals[0].subtitle}</p>
              </div>
              <div className="flex justify-end">
                <Link
                  href={festivalDeals[0].ctaHref}
                  className="btn-primary px-4 py-2 text-xs uppercase tracking-wider"
                >
                  {festivalDeals[0].ctaText}
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. Trending Print Suites */}
      <section aria-labelledby="trending-heading">
        <div className="flex items-center justify-between mb-5">
          <h2 id="trending-heading" className="text-xl sm:text-2xl font-serif font-bold text-[#12161A]">
            Trending on Vajra Prints
          </h2>
          <Link
            href="/shop?sort=popularity"
            className="text-xs font-semibold uppercase tracking-wider text-[#B38F4D] hover:underline inline-flex items-center gap-1"
          >
            <span>Shop Trending</span>
            <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trendingProducts.map((prod) => (
            <Link
              key={prod.id}
              href={`/shop/${prod.slug}`}
              className="card-luxury rounded-2xl overflow-hidden bg-white flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] relative bg-[#F8F5EE] overflow-hidden">
                  <img
                    src={prod.images[0]?.url || ""}
                    alt={prod.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/95 text-[11px] font-bold text-[#12161A]">
                    {prod.ratingAvg} <Star size={11} filled className="text-emerald-600" />
                  </span>
                  {prod.discountPercent > 0 && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">
                      {prod.discountPercent}% OFF
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-serif font-bold text-sm text-[#12161A] line-clamp-1">
                    {prod.name}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-serif font-bold text-base text-[#12161A]">
                      ₹{prod.basePrice}
                    </span>
                    <span className="text-xs text-[#8C8270] line-through">₹{prod.mrpPrice}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Design Your Own CTA Tiles */}
      <section aria-label="Design tools" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          href="/editor"
          className="rounded-2xl bg-white p-6 border border-[#E8E2D5] hover:border-[#D4AF37] transition flex items-start gap-4 shadow-sm"
        >
          <div className="w-11 h-11 rounded-xl bg-[#12161A] text-[#D4AF37] flex items-center justify-center shrink-0">
            <Layers size={20} />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-[#12161A]">Design in 2D Studio</h3>
            <p className="text-xs text-[#5A5346] mt-1">
              Customize wedding cards, visiting cards &amp; certificates with 3mm bleed guides.
            </p>
          </div>
        </Link>

        <Link
          href="/customizer/box"
          className="rounded-2xl bg-white p-6 border border-[#E8E2D5] hover:border-[#D4AF37] transition flex items-start gap-4 shadow-sm"
        >
          <div className="w-11 h-11 rounded-xl bg-[#12161A] text-[#D4AF37] flex items-center justify-center shrink-0">
            <Box size={20} />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-[#12161A]">3D Packaging Builder</h3>
            <p className="text-xs text-[#5A5346] mt-1">
              Preview rigid magnetic boxes &amp; custom artwork wraps in real-time 3D.
            </p>
          </div>
        </Link>

        <Link
          href="/laser-cutting"
          className="rounded-2xl bg-white p-6 border border-[#E8E2D5] hover:border-[#D4AF37] transition flex items-start gap-4 shadow-sm"
        >
          <div className="w-11 h-11 rounded-xl bg-[#12161A] text-[#D4AF37] flex items-center justify-center shrink-0">
            <Scissors size={20} />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-[#12161A]">Laser Cut Calculator</h3>
            <p className="text-xs text-[#5A5346] mt-1">
              Upload SVGs for instant acrylic, wood &amp; brass perimeter pricing.
            </p>
          </div>
        </Link>
      </section>

      {/* 6. Testimonials Row */}
      <section aria-labelledby="testimonials-heading" className="bg-[#FAF7F0] rounded-3xl p-8 border border-[#E5DEC9]">
        <h2 id="testimonials-heading" className="text-xl font-serif font-bold text-[#12161A] mb-5 text-center">
          Trusted by Bengaluru Families &amp; Brands
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              name: "Ananya & Karthik",
              city: "Indiranagar, Bengaluru",
              quote: "300 gold foil wedding cards delivered ahead of schedule with flawless proof approval.",
            },
            {
              name: "Rohan Deshmukh",
              city: "Koramangala, Bengaluru",
              quote: "Our 600 GSM cotton visiting cards feel extraordinary. Best prepress quality in town.",
            },
            {
              name: "Meera Nair",
              city: "Jayanagar, Bengaluru",
              quote: "The rose-pink mirror acrylic name plate from Vajra Prints was laser-cut to perfection.",
            },
          ].map((t) => (
            <div key={t.name} className="bg-white p-5 rounded-2xl border border-[#E8E2D5] space-y-2">
              <div className="flex text-[#D4AF37]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={13} filled />
                ))}
              </div>
              <p className="text-xs text-[#5A5346] italic">&ldquo;{t.quote}&rdquo;</p>
              <p className="text-xs font-bold text-[#12161A]">
                {t.name} <span className="font-normal text-[#6B6354]">• {t.city}</span>
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
