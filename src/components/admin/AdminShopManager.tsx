"use client";

import React, { useEffect, useState } from "react";
import type { ShopReviewItem, DealBannerItem } from "@/lib/shopCatalogData";
import type { ReturnRequestItem } from "@/lib/shopStore";

export default function AdminShopManager() {
  const [reviews, setReviews] = useState<ShopReviewItem[]>([]);
  const [returns, setReturns] = useState<ReturnRequestItem[]>([]);
  const [deals, setDeals] = useState<DealBannerItem[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  // Deal form
  const [dealTitle, setDealTitle] = useState("");
  const [dealSub, setDealSub] = useState("");
  const [dealTag, setDealTag] = useState("FLAT 20% OFF");
  const [dealHref, setDealHref] = useState("/shop");
  const [dealPlacement, setDealPlacement] = useState<"HERO" | "DEAL_OF_DAY" | "FESTIVAL">("FESTIVAL");

  const loadAll = () => {
    fetch("/api/shop/reviews?all=1")
      .then((r) => r.json())
      .then((d) => d.success && setReviews(d.reviews || []))
      .catch(() => {});

    fetch("/api/shop/account?all=1")
      .then((r) => r.json())
      .then((d) => d.success && setReturns(d.returns || []))
      .catch(() => {});

    fetch("/api/shop/deals?all=1")
      .then((r) => r.json())
      .then((d) => d.success && setDeals(d.deals || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleModerateReview = async (reviewId: string, status: "APPROVED" | "REJECTED") => {
    const res = await fetch("/api/shop/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "moderate", reviewId, status }),
    });
    if (res.ok) {
      setMsg(`Review ${status.toLowerCase()}.`);
      loadAll();
    }
  };

  const handleReturnDecision = async (id: string, status: "APPROVED" | "REJECTED") => {
    const res = await fetch("/api/shop/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setMsg(`Return request ${status.toLowerCase()}.`);
      loadAll();
    }
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/shop/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: dealTitle,
        subtitle: dealSub,
        ctaText: "Shop Deal",
        ctaHref: dealHref,
        discountTag: dealTag,
        placement: dealPlacement,
        isActive: true,
        sortOrder: deals.length + 1,
      }),
    });
    if (res.ok) {
      setDealTitle("");
      setDealSub("");
      setMsg("Published new deal banner.");
      loadAll();
    }
  };

  return (
    <div className="mt-10 space-y-6">
      <h2 className="text-2xl font-serif font-bold text-[#12161A]">
        Storefront Moderation, Returns &amp; Deals
      </h2>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Return / Misprint Requests */}
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-3">
          <h3 className="font-serif font-bold text-base text-[#12161A]">
            Misprint / Return Requests ({returns.length})
          </h3>
          {returns.length === 0 ? (
            <p className="text-xs text-[#6B6354]">No return or reprint requests pending.</p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {returns.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E8E2D5] text-xs space-y-1.5">
                  <div className="flex justify-between font-bold text-[#12161A]">
                    <span>#{r.orderNumber} ({r.requestType})</span>
                    <span>{r.status}</span>
                  </div>
                  <p className="text-[#5A5346]">{r.reason}: {r.description}</p>
                  {r.status === "PENDING" && (
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => handleReturnDecision(r.id, "APPROVED")} className="px-2.5 py-1 rounded bg-emerald-700 text-white text-[10px] font-bold">
                        Approve
                      </button>
                      <button onClick={() => handleReturnDecision(r.id, "REJECTED")} className="px-2.5 py-1 rounded bg-rose-700 text-white text-[10px] font-bold">
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Review Moderation */}
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-3">
          <h3 className="font-serif font-bold text-base text-[#12161A]">
            Review Moderation ({reviews.length})
          </h3>
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E8E2D5] text-xs space-y-1">
                <div className="flex justify-between font-bold text-[#12161A]">
                  <span>{rev.authorName} ({rev.rating}★)</span>
                  <span className="text-[10px]">{rev.status}</span>
                </div>
                <p className="text-[#5A5346] line-clamp-2">{rev.comment}</p>
                <div className="flex gap-2 pt-1">
                  <button onClick={() => handleModerateReview(rev.id, "APPROVED")} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Approve
                  </button>
                  <button onClick={() => handleModerateReview(rev.id, "REJECTED")} className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                    Hide
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Deals & Banner Manager */}
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-3">
          <h3 className="font-serif font-bold text-base text-[#12161A]">
            Add Deal / Banner ({deals.length})
          </h3>
          <form onSubmit={handleCreateDeal} className="space-y-2">
            <input required placeholder="Banner Title" value={dealTitle} onChange={(e) => setDealTitle(e.target.value)} className="input-atelier text-xs" />
            <input required placeholder="Subtitle / Offer details" value={dealSub} onChange={(e) => setDealSub(e.target.value)} className="input-atelier text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Discount Tag" value={dealTag} onChange={(e) => setDealTag(e.target.value)} className="input-atelier text-xs" />
              <select value={dealPlacement} onChange={(e) => setDealPlacement(e.target.value as "HERO" | "DEAL_OF_DAY" | "FESTIVAL")} className="input-atelier text-xs">
                <option value="FESTIVAL">Festival Strip</option>
                <option value="DEAL_OF_DAY">Deal of the Day</option>
                <option value="HERO">Hero Carousel</option>
              </select>
            </div>
            <input required placeholder="CTA Link (/shop...)" value={dealHref} onChange={(e) => setDealHref(e.target.value)} className="input-atelier text-xs" />
            <button type="submit" className="btn-primary w-full py-2 text-xs uppercase">
              Publish Banner
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
