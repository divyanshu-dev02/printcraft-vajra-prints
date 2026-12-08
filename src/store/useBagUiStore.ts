import { create } from "zustand";

export type BagDrawerTab = "BAG" | "WISHLIST";

interface BagUiState {
  isOpen: boolean;
  activeTab: BagDrawerTab;
  appliedCoupon: string | null;
  appliedDiscount: number;
  openDrawer: (tab?: BagDrawerTab) => void;
  closeDrawer: () => void;
  setActiveTab: (tab: BagDrawerTab) => void;
  setAppliedCoupon: (code: string | null, discountAmount?: number) => void;
}

export const PROMO_CODES: Record<
  string,
  { label: string; type: "PERCENT" | "FLAT"; value: number; minSubtotal: number }
> = {
  VAJRA10: { label: "10% Off Atelier Print Suite", type: "PERCENT", value: 10, minSubtotal: 500 },
  WELCOME150: { label: "₹150 Off First Order", type: "FLAT", value: 150, minSubtotal: 1000 },
  BULK500: { label: "₹500 Off Orders Above ₹3,000", type: "FLAT", value: 500, minSubtotal: 3000 },
};

export function calculateCouponDiscount(subtotal: number, code: string | null): number {
  if (!code) return 0;
  const promo = PROMO_CODES[code.toUpperCase()];
  if (!promo || subtotal < promo.minSubtotal) return 0;
  if (promo.type === "PERCENT") {
    return Math.round((subtotal * promo.value) / 100);
  }
  return Math.min(subtotal, promo.value);
}

export const useBagUiStore = create<BagUiState>((set) => ({
  isOpen: false,
  activeTab: "BAG",
  appliedCoupon: null,
  appliedDiscount: 0,
  openDrawer: (tab = "BAG") => set({ isOpen: true, activeTab: tab }),
  closeDrawer: () => set({ isOpen: false }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setAppliedCoupon: (code, discountAmount = 0) =>
    set({
      appliedCoupon: code ? code.toUpperCase() : null,
      appliedDiscount: code ? discountAmount : 0,
    }),
}));
