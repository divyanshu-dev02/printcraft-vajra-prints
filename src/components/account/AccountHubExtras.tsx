"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type {
  SavedAddressItem,
  ReturnRequestItem,
  RewardsLedgerItem,
} from "@/lib/shopStore";
import { useCartStore } from "@/store/useCartStore";
import { useDesignStore } from "@/store/useDesignStore";
import { useBagUiStore } from "@/store/useBagUiStore";
import {
  Sparkles,
  MapPin,
  Trash2,
  Check,
  RotateCcw,
  ShieldCheck,
} from "@/components/ui/icons";

interface AccountOrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  items: Array<{ productName: string; quantity: number; totalPrice: number }>;
  createdAt: string;
}

const TIMELINE_STEPS = ["PLACED", "PAID", "PROOFING", "PRINTING", "FINISHING", "SHIPPED", "DELIVERED"];

export default function AccountHubExtras({
  userId,
  orders,
  onOrderCancelled,
}: {
  userId: string;
  orders: AccountOrderSummary[];
  onOrderCancelled?: (orderNumber: string) => void;
}) {
  const [addresses, setAddresses] = useState<SavedAddressItem[]>([]);
  const [returns, setReturns] = useState<ReturnRequestItem[]>([]);
  const [rewards, setRewards] = useState<{
    balance: number;
    lifetimeEarned: number;
    tier: string;
    ledger: RewardsLedgerItem[];
  }>({ balance: 0, lifetimeEarned: 0, tier: "Silver", ledger: [] });

  // Address Form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrCity, setAddrCity] = useState("Bengaluru");
  const [addrState, setAddrState] = useState("Karnataka");
  const [addrPin, setAddrPin] = useState("560053");
  const [addrDefault, setAddrDefault] = useState(true);

  // Return / Misprint Request Form
  const [retOrder, setRetOrder] = useState("");
  const [retType, setRetType] = useState<"EXCHANGE" | "REPRINT" | "RETURN">("REPRINT");
  const [retReason, setRetReason] = useState("Print color mismatch / misprint");
  const [retDesc, setRetDesc] = useState("");
  const [retPhoto, setRetPhoto] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useBagUiStore((s) => s.openDrawer);
  const { designTitle, currentCategory, previewDataUrl, dimensionsMm } = useDesignStore();

  const loadAccountExtras = () => {
    fetch(`/api/shop/account?userId=${encodeURIComponent(userId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setAddresses(d.addresses || []);
          setReturns(d.returns || []);
          if (d.rewards) setRewards(d.rewards);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadAccountExtras();
  }, [userId]);

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/shop/account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_address",
        payload: {
          userId,
          label: addrLabel,
          fullName: addrName,
          phone: addrPhone,
          line1: addrLine1,
          city: addrCity,
          state: addrState,
          postalCode: addrPin,
          isDefault: addrDefault,
        },
      }),
    });
    const d = await res.json();
    if (d.success) {
      setShowAddrForm(false);
      setAddrName("");
      setAddrLine1("");
      loadAccountExtras();
      setFeedback("Saved delivery address.");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(
      `/api/shop/account?userId=${encodeURIComponent(userId)}&addressId=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    loadAccountExtras();
  };

  const handleCancelOrder = async (orderNumber: string) => {
    const res = await fetch("/api/shop/account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel_order", orderNumber, userId }),
    });
    const d = await res.json();
    if (d.success) {
      setFeedback(`Order #${orderNumber} cancelled.`);
      onOrderCancelled?.(orderNumber);
    } else {
      setFeedback(d.error || "Unable to cancel order.");
    }
  };

  const handleReorder = (ord: AccountOrderSummary) => {
    ord.items.forEach((it) => {
      addItem({
        productId: `reorder-${ord.orderNumber}`,
        productName: it.productName,
        productImage:
          "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80",
        category: "REORDER",
        quantity: it.quantity,
        unitPrice: Math.round(it.totalPrice / Math.max(1, it.quantity)),
        totalPrice: it.totalPrice,
        selectedOptions: { reorderedFrom: ord.orderNumber },
      });
    });
    openDrawer("BAG");
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/shop/account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_return",
        payload: {
          orderNumber: retOrder || orders[0]?.orderNumber || "VP-2026-1001",
          userId,
          reason: retReason,
          description: retDesc,
          photoUrl: retPhoto.trim() || undefined,
          requestType: retType,
        },
      }),
    });
    const d = await res.json();
    if (d.success) {
      setRetDesc("");
      setRetPhoto("");
      loadAccountExtras();
      setFeedback("Return / Misprint reprint request submitted for staff review.");
    }
  };

  return (
    <div className="space-y-8 mt-8">
      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Check size={14} /> {feedback}
          </span>
          <button onClick={() => setFeedback(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* 1. Vajra Rewards Loyalty Card & Ledger */}
      <section className="bg-[#12161A] text-[#FDFBF7] rounded-2xl p-6 border border-[#D4AF37]/40 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles size={13} />
              <span>Vajra Rewards • {rewards.tier} Tier</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-white">
              {rewards.balance.toLocaleString("en-IN")} Points Available
            </h2>
            <p className="text-xs text-[#C2B8A3] mt-0.5">
              1 Point = ₹1 discount at checkout (up to 25% of order subtotal). Lifetime earned:{" "}
              {rewards.lifetimeEarned} pts.
            </p>
          </div>
          <Link
            href="/checkout"
            className="px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#12161A] text-xs font-bold uppercase tracking-wider self-start"
          >
            Redeem at Checkout
          </Link>
        </div>

        {rewards.ledger.length > 0 && (
          <div className="pt-4 space-y-2 max-h-40 overflow-y-auto">
            {rewards.ledger.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between text-xs py-1.5 border-b border-white/5"
              >
                <span className="text-[#E8E2D5]">{entry.description}</span>
                <span
                  className={`font-mono font-bold ${
                    entry.type === "EARN" ? "text-emerald-400" : "text-amber-400"
                  }`}
                >
                  {entry.type === "EARN" ? `+${entry.points}` : `-${entry.points}`} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Saved Delivery Addresses */}
      <section className="bg-white rounded-2xl border border-[#E8E2D5] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif font-bold text-lg text-[#12161A] flex items-center gap-2">
            <MapPin size={18} className="text-[#D4AF37]" />
            <span>Saved Delivery Addresses ({addresses.length})</span>
          </h2>
          <button
            onClick={() => setShowAddrForm((v) => !v)}
            className="btn-secondary px-3.5 py-1.5 text-xs"
          >
            {showAddrForm ? "Close" : "+ Add Address"}
          </button>
        </div>

        {showAddrForm && (
          <form onSubmit={handleSaveAddress} className="bg-[#FAF7F0] p-4 rounded-xl border border-[#E5DEC9] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Label (Home / Office)" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} className="input-atelier text-xs" />
            <input required placeholder="Full Name" value={addrName} onChange={(e) => setAddrName(e.target.value)} className="input-atelier text-xs" />
            <input required placeholder="Phone (+91...)" value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} className="input-atelier text-xs" />
            <input required placeholder="Street / Building" value={addrLine1} onChange={(e) => setAddrLine1(e.target.value)} className="input-atelier text-xs" />
            <input required placeholder="City" value={addrCity} onChange={(e) => setAddrCity(e.target.value)} className="input-atelier text-xs" />
            <input required placeholder="State" value={addrState} onChange={(e) => setAddrState(e.target.value)} className="input-atelier text-xs" />
            <input required maxLength={6} placeholder="6-digit PIN" value={addrPin} onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, "").slice(0, 6))} className="input-atelier text-xs font-mono" />
            <label className="flex items-center gap-2 text-xs text-[#12161A]">
              <input type="checkbox" checked={addrDefault} onChange={(e) => setAddrDefault(e.target.checked)} />
              Set as default address
            </label>
            <button type="submit" className="btn-primary py-2 text-xs uppercase sm:col-span-2">
              Save Address
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((a) => (
            <div key={a.id} className="p-4 rounded-xl border border-[#E8E2D5] bg-[#FDFBF7] flex justify-between gap-3">
              <div className="text-xs space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#12161A]">{a.label}</span>
                  {a.isDefault && (
                    <span className="px-2 py-0.5 rounded-full bg-[#12161A] text-[#D4AF37] text-[9px] font-bold uppercase">
                      Default
                    </span>
                  )}
                </div>
                <p className="font-semibold text-[#12161A]">{a.fullName}</p>
                <p className="text-[#5A5346]">{a.line1}, {a.city}, {a.state} - {a.postalCode}</p>
                <p className="text-[#6B6354]">{a.phone}</p>
              </div>
              <button onClick={() => handleDeleteAddress(a.id)} aria-label="Delete address" className="text-neutral-400 hover:text-red-600 self-start">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Order Timeline, Reorder & Cancel while PLACED */}
      {orders.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#E8E2D5] p-6 space-y-4">
          <h2 className="font-serif font-bold text-lg text-[#12161A]">
            Order Timelines &amp; Quick Actions
          </h2>
          <div className="space-y-4">
            {orders.map((ord) => {
              const stageIdx = TIMELINE_STEPS.indexOf(ord.status);
              return (
                <div key={ord.id} className="p-4 rounded-xl border border-[#E8E2D5] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Link href={`/orders/${ord.orderNumber}`} className="font-serif font-bold text-sm text-[#12161A] hover:text-[#B38F4D]">
                        Order #{ord.orderNumber}
                      </Link>
                      <span className="text-xs text-[#6B6354] ml-2">
                        ₹{ord.totalAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReorder(ord)}
                        className="px-3 py-1.5 rounded-lg bg-[#FAF7F0] border border-[#DCD5C5] text-xs font-semibold text-[#12161A] hover:bg-[#ECE6D8] inline-flex items-center gap-1"
                      >
                        <RotateCcw size={12} /> Reorder
                      </button>
                      {ord.status === "PLACED" && (
                        <button
                          onClick={() => handleCancelOrder(ord.orderNumber)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Timeline Steps */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-1">
                    {TIMELINE_STEPS.map((st, idx) => {
                      const done = ord.status !== "CANCELLED" && stageIdx >= idx;
                      return (
                        <div key={st} className="flex items-center gap-1 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                              done
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-neutral-100 text-neutral-500"
                            }`}
                          >
                            {st}
                          </span>
                          {idx < TIMELINE_STEPS.length - 1 && (
                            <span className="w-3 h-px bg-[#DCD5C5]" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. My Saved Studio Designs */}
      <section className="bg-white rounded-2xl border border-[#E8E2D5] p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif font-bold text-lg text-[#12161A]">My Designs</h2>
          <Link href="/editor" className="text-xs font-semibold text-[#B38F4D] hover:underline">
            Open 2D Studio →
          </Link>
        </div>
        <div className="p-4 rounded-xl border border-[#E8E2D5] bg-[#FAF7F0] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {previewDataUrl ? (
              <img src={previewDataUrl} alt={designTitle} className="w-14 h-14 rounded-lg object-cover border border-[#DCD5C5]" />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-[#12161A] text-[#D4AF37] flex items-center justify-center font-serif font-bold">
                2D
              </div>
            )}
            <div>
              <p className="font-serif font-bold text-sm text-[#12161A]">{designTitle}</p>
              <p className="text-xs text-[#6B6354]">
                {currentCategory.replace("_", " ")} • {dimensionsMm.width}x{dimensionsMm.height} mm
              </p>
            </div>
          </div>
          <Link href={`/editor?category=${currentCategory}`} className="btn-primary px-4 py-2 text-xs">
            Resume Editing
          </Link>
        </div>
      </section>

      {/* 5. Return / Misprint Exchange Request */}
      <section className="bg-white rounded-2xl border border-[#E8E2D5] p-6 space-y-4">
        <h2 className="font-serif font-bold text-lg text-[#12161A] flex items-center gap-2">
          <ShieldCheck size={18} className="text-[#D4AF37]" />
          <span>Misprint / Return &amp; Exchange Request</span>
        </h2>
        <form onSubmit={handleSubmitReturn} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Order # (e.g. VP-2026-1001)"
            value={retOrder}
            onChange={(e) => setRetOrder(e.target.value)}
            className="input-atelier text-xs"
          />
          <select
            value={retType}
            onChange={(e) => setRetType(e.target.value as "EXCHANGE" | "REPRINT" | "RETURN")}
            className="input-atelier text-xs"
          >
            <option value="REPRINT">Free Misprint Reprint</option>
            <option value="EXCHANGE">Exchange</option>
            <option value="RETURN">Return &amp; Refund</option>
          </select>
          <input
            required
            placeholder="Reason"
            value={retReason}
            onChange={(e) => setRetReason(e.target.value)}
            className="input-atelier text-xs sm:col-span-2"
          />
          <textarea
            required
            rows={2}
            placeholder="Describe the misprint, trim, or foil issue..."
            value={retDesc}
            onChange={(e) => setRetDesc(e.target.value)}
            className="input-atelier text-xs sm:col-span-2"
          />
          <input
            placeholder="Photo URL of misprint (optional)"
            value={retPhoto}
            onChange={(e) => setRetPhoto(e.target.value)}
            className="input-atelier text-xs sm:col-span-2"
          />
          <button type="submit" className="btn-primary py-2.5 text-xs uppercase sm:col-span-2">
            Submit Return / Reprint Request
          </button>
        </form>

        {returns.length > 0 && (
          <div className="pt-3 border-t border-[#E8E2D5] space-y-2">
            {returns.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E8E2D5] flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-[#12161A]">
                    Order #{r.orderNumber} ({r.requestType}) — {r.reason}
                  </p>
                  <p className="text-[#5A5346]">{r.description}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    r.status === "APPROVED"
                      ? "bg-emerald-100 text-emerald-800"
                      : r.status === "REJECTED"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
