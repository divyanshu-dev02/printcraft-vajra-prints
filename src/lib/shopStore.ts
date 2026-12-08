import fs from "fs";
import path from "path";
import {
  SHOP_CATEGORIES,
  SHOP_PRODUCTS,
  PINCODE_ZONES,
  PROMO_COUPONS,
  INITIAL_DEAL_BANNERS,
  INITIAL_SHOP_REVIEWS,
  type ShopReviewItem,
  type DealBannerItem,
  type PromoCouponItem,
  type PincodeZoneItem,
} from "./shopCatalogData";

export interface SavedAddressItem {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
  createdAt: string;
}

export interface ReturnRequestItem {
  id: string;
  orderNumber: string;
  userId: string;
  reason: string;
  description: string;
  photoUrl?: string;
  requestType: "RETURN" | "EXCHANGE" | "REPRINT";
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminNotes?: string;
  createdAt: string;
}

export interface RewardsLedgerItem {
  id: string;
  userId: string;
  orderNumber?: string;
  points: number;
  type: "EARN" | "REDEEM";
  description: string;
  createdAt: string;
}

export interface AppNotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "ORDER" | "OFFER" | "REWARDS";
  linkUrl?: string;
  isRead: boolean;
  createdAt: string;
}

interface ShopExtDatabase {
  reviews: ShopReviewItem[];
  addresses: SavedAddressItem[];
  returns: ReturnRequestItem[];
  rewards: RewardsLedgerItem[];
  deals: DealBannerItem[];
  notifications: AppNotificationItem[];
  coupons: PromoCouponItem[];
  pincodeZones: PincodeZoneItem[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const SHOP_EXT_FILE = path.join(DATA_DIR, "shop-ext.json");

const globalForShop = globalThis as typeof globalThis & {
  __printcraftShopExtCache?: ShopExtDatabase;
};

function getInitialDb(): ShopExtDatabase {
  return {
    reviews: INITIAL_SHOP_REVIEWS.map((r) => ({ ...r })),
    addresses: [
      {
        id: "addr-demo-1",
        userId: "aarav",
        label: "Office",
        fullName: "Aarav Sharma",
        phone: "+91 98450 11223",
        line1: "42, MG Road, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        postalCode: "560038",
        isDefault: true,
        createdAt: "2026-11-01T10:00:00Z",
      },
    ],
    returns: [],
    rewards: [
      {
        id: "rew-seed-1",
        userId: "aarav",
        orderNumber: "VP-2026-1001",
        points: 350,
        type: "EARN",
        description: "Welcome & Silver Tier Bonus (Vajra Rewards)",
        createdAt: "2026-11-15T10:00:00Z",
      },
    ],
    deals: INITIAL_DEAL_BANNERS.map((d) => ({ ...d })),
    notifications: [
      {
        id: "notif-seed-1",
        userId: "ALL",
        title: "Wedding Season Offer Live!",
        message: "Use code WEDDING20 to save 20% on wedding cards & luxury boxes.",
        type: "OFFER",
        linkUrl: "/shop?category=wedding-cards",
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ],
    coupons: PROMO_COUPONS.map((c) => ({ ...c })),
    pincodeZones: PINCODE_ZONES.map((z) => ({ ...z })),
  };
}

function readDb(): ShopExtDatabase {
  if (globalForShop.__printcraftShopExtCache) {
    return globalForShop.__printcraftShopExtCache;
  }
  try {
    if (fs.existsSync(SHOP_EXT_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SHOP_EXT_FILE, "utf8")) as ShopExtDatabase;
      globalForShop.__printcraftShopExtCache = parsed;
      return parsed;
    }
  } catch {
    // Fallback to initial seeded data
  }
  const seeded = getInitialDb();
  writeDb(seeded);
  return seeded;
}

function writeDb(db: ShopExtDatabase): void {
  globalForShop.__printcraftShopExtCache = db;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(SHOP_EXT_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Read-only serverless fallback keeps globalThis cache
  }
}

export function getShopCategories() {
  return SHOP_CATEGORIES;
}

export function getShopProducts() {
  return SHOP_PRODUCTS;
}

export function getShopProductBySlug(slug: string) {
  return SHOP_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export function lookupPincode(pincode: string) {
  const db = readDb();
  const clean = pincode.replace(/\D/g, "");
  if (clean.length !== 6) return null;
  const prefix = clean.slice(0, 3);
  const exact = db.pincodeZones.find((z) => z.pincodePrefix === prefix);
  if (exact) return exact;
  return {
    pincodePrefix: prefix,
    city: "Rest of India",
    state: "Pan-India Shiprocket",
    serviceable: true,
    minDays: 4,
    maxDays: 7,
    shippingFee: 140,
    expressAvailable: false,
    codAvailable: false,
  };
}

export function getCoupons() {
  return readDb().coupons.filter((c) => c.isActive);
}

export function getReviews(productSlug?: string, includeAll = false) {
  const db = readDb();
  return db.reviews
    .filter((r) => (includeAll ? true : r.status === "APPROVED"))
    .filter((r) => (productSlug ? r.productSlug === productSlug : true))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function addReview(review: Omit<ShopReviewItem, "id" | "helpfulCount" | "createdAt">) {
  const db = readDb();
  const created: ShopReviewItem = {
    ...review,
    id: `srev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    helpfulCount: 0,
    createdAt: new Date().toISOString(),
  };
  db.reviews.unshift(created);
  writeDb(db);
  return created;
}

export function voteReviewHelpful(reviewId: string) {
  const db = readDb();
  const target = db.reviews.find((r) => r.id === reviewId);
  if (!target) return null;
  target.helpfulCount += 1;
  writeDb(db);
  return target;
}

export function moderateReview(reviewId: string, status: "APPROVED" | "REJECTED" | "PENDING") {
  const db = readDb();
  const target = db.reviews.find((r) => r.id === reviewId);
  if (!target) return null;
  target.status = status;
  writeDb(db);
  return target;
}

export function getAddresses(userId: string) {
  return readDb().addresses.filter((a) => a.userId === userId);
}

export function saveAddress(addr: Omit<SavedAddressItem, "id" | "createdAt"> & { id?: string }) {
  const db = readDb();
  if (addr.isDefault) {
    db.addresses.forEach((a) => {
      if (a.userId === addr.userId) a.isDefault = false;
    });
  }
  if (addr.id) {
    const idx = db.addresses.findIndex((a) => a.id === addr.id && a.userId === addr.userId);
    if (idx !== -1) {
      db.addresses[idx] = { ...db.addresses[idx], ...addr };
      writeDb(db);
      return db.addresses[idx];
    }
  }
  const created: SavedAddressItem = {
    ...addr,
    id: `addr-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db.addresses.push(created);
  writeDb(db);
  return created;
}

export function deleteAddress(userId: string, addressId: string) {
  const db = readDb();
  db.addresses = db.addresses.filter((a) => !(a.id === addressId && a.userId === userId));
  writeDb(db);
}

export function getReturnRequests(userId?: string) {
  const db = readDb();
  return (userId ? db.returns.filter((r) => r.userId === userId) : db.returns).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createReturnRequest(
  req: Omit<ReturnRequestItem, "id" | "status" | "createdAt">
) {
  const db = readDb();
  const created: ReturnRequestItem = {
    ...req,
    id: `ret-${Date.now()}`,
    status: "PENDING",
    createdAt: new Date().toISOString(),
  };
  db.returns.unshift(created);
  writeDb(db);
  return created;
}

export function updateReturnRequestStatus(
  id: string,
  status: "APPROVED" | "REJECTED",
  adminNotes?: string
) {
  const db = readDb();
  const target = db.returns.find((r) => r.id === id);
  if (!target) return null;
  target.status = status;
  if (adminNotes !== undefined) target.adminNotes = adminNotes;
  writeDb(db);
  return target;
}

export function getRewardsBalanceAndLedger(userId: string) {
  const db = readDb();
  const ledger = db.rewards
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const balance = ledger.reduce(
    (sum, item) => (item.type === "EARN" ? sum + item.points : sum - item.points),
    0
  );
  const lifetimeEarned = ledger
    .filter((i) => i.type === "EARN")
    .reduce((sum, i) => sum + i.points, 0);
  const tier =
    lifetimeEarned >= 2500 ? "Platinum" : lifetimeEarned >= 1000 ? "Gold" : "Silver";
  return { balance: Math.max(0, balance), lifetimeEarned, tier, ledger };
}

export function addRewardsEntry(entry: Omit<RewardsLedgerItem, "id" | "createdAt">) {
  const db = readDb();
  const created: RewardsLedgerItem = {
    ...entry,
    id: `rew-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db.rewards.unshift(created);
  writeDb(db);
  return created;
}

export function getDealBanners(includeInactive = false) {
  const db = readDb();
  return db.deals
    .filter((d) => (includeInactive ? true : d.isActive))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function upsertDealBanner(banner: Omit<DealBannerItem, "id"> & { id?: string }) {
  const db = readDb();
  if (banner.id) {
    const idx = db.deals.findIndex((d) => d.id === banner.id);
    if (idx !== -1) {
      db.deals[idx] = { ...db.deals[idx], ...banner };
      writeDb(db);
      return db.deals[idx];
    }
  }
  const created: DealBannerItem = {
    ...banner,
    id: `deal-${Date.now()}`,
  };
  db.deals.push(created);
  writeDb(db);
  return created;
}

export function getNotifications(userId: string) {
  const db = readDb();
  return db.notifications
    .filter((n) => n.userId === userId || n.userId === "ALL")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function addNotification(
  notif: Omit<AppNotificationItem, "id" | "isRead" | "createdAt">
) {
  const db = readDb();
  const created: AppNotificationItem = {
    ...notif,
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(created);
  writeDb(db);
  return created;
}

export function markNotificationsRead(userId: string, notificationId?: string) {
  const db = readDb();
  db.notifications.forEach((n) => {
    if (n.userId === userId || n.userId === "ALL") {
      if (!notificationId || n.id === notificationId) {
        n.isRead = true;
      }
    }
  });
  writeDb(db);
}
