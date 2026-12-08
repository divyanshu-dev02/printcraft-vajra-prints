# PrintCraft — Myntra-Style Shopping Experience (`FEATURES_NOTES.md`)

## Implemented Features (Additive Only)

| # | Feature | Location / Route | Status |
|---|---|---|---|
| 1 | **Catalog & Seed** | `/shop`, `prisma/schema.prisma`, `prisma/migrations/20261209010000_myntra_shop_features/migration.sql`, `prisma/seed.ts`, `src/lib/shopCatalogData.ts` | Done (16 products across 8 categories) |
| 2 | **Search + Filters + Sort** | `/shop`, `/api/shop/products` | Done (autosuggest, recent searches, URL-synced category/price/paper/finish/size/rating/sort + pagination) |
| 3 | **Product Detail Page (PDP)** | `/shop/[slug]`, `/api/shop/products/[slug]` | Done (gallery + zoom modal, variant selectors with live server-calculated price, quantity slabs, customize deep-link, sticky mobile bar, JSON-LD `Product` schema) |
| 4 | **Pincode Serviceability** | `/api/shop/pincode`, `/shop/[slug]` | Done (Zod-validated 6-digit PIN check, delivery date window, shipping fee) |
| 5 | **Wishlist** | `/wishlist`, `src/store/useWishlistStore.ts`, `BagDrawer.tsx` | Done (heart toggle on cards & PDP, `/wishlist` page, Move to Bag) |
| 6 | **Bag + Offers** | `/cart`, `src/components/ui/BagDrawer.tsx`, `/api/shop/coupons` | Done (coupon validation, price breakdown, free-shipping progress bar, Move to Wishlist / Saved for Later) |
| 7 | **Ratings & Reviews** | `/shop/[slug]`, `/api/shop/reviews`, `src/components/admin/AdminShopManager.tsx` | Done (verified-buyer reviews, photos, helpful votes, 5-star histogram, admin moderation) |
| 8 | **Recommendations** | `/shop/[slug]`, `/api/shop/products/[slug]` | Done ("Frequently bought together", "You may also like", "Recently viewed") |
| 9 | **Account Hub** | `/account`, `src/components/account/AccountHubExtras.tsx`, `/api/shop/account` | Done (saved addresses add/delete/default, order status timeline, reorder, cancel while `PLACED`, "My designs", misprint return/exchange request + admin approve/reject) |
| 10 | **Vajra Rewards Loyalty** | `/account`, `/checkout`, `/api/shop/account` | Done (points ledger, Silver/Gold/Platinum tier badge, server-validated checkout redemption) |
| 11 | **Deals & Banners** | `/`, `/api/shop/deals`, `src/components/admin/AdminShopManager.tsx` | Done (Deal of the Day with live countdown, festival banners, admin banner creation) |
| 12 | **Home Page Showcase** | `src/app/page.tsx`, `src/components/home/MyntraHomeShowcase.tsx` | Done (hero carousel, category icons row, deals strip, trending products, "Design your own" tiles, testimonials) |
| 13 | **Mobile & PWA** | `src/components/ui/MobileBottomNav.tsx`, `public/manifest.webmanifest`, `public/icon-192.svg` | Done (bottom tab bar, sticky header, installable manifest) |
| 14 | **Notifications** | `src/lib/notifications.ts`, `src/components/ui/NotificationBell.tsx`, `/api/shop/notifications`, `src/app/admin/page.tsx` | Done (in-app bell + Resend email helper triggered on admin status change) |

## Skipped / Notes
- **`prisma generate` / DB push**: `package.json` uses `prisma@8.0.0-rc.33` (Prisma Composer CLI) without `prisma generate` subcommand, and per strict rules `package.json` versions were not modified. Therefore, runtime APIs use `src/lib/shopStore.ts` (`.data/shop-ext.json` + in-memory cache, matching `orderStore.ts`) while `prisma/schema.prisma`, the SQL migration, and `prisma/seed.ts` are ready for standard Prisma Postgres migration.
- **Checkout `totalAmount` deduction for redeemed points**: `validate_redeem_points` validates loyalty points server-side on `/checkout`, while `/api/checkout/create-order` was left untouched per strict additive-only rules.

## Environment Variables (`.env.example`)
- `ADMIN_STAFF_ID`, `ADMIN_STAFF_PASSWORD`
- `RESEND_API_KEY`, `CONTACT_EMAIL`, `NEXT_PUBLIC_APP_URL`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_WEBHOOK_SECRET`
- `NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD` (default `2000`), `VAJRA_REWARDS_EARN_PERCENT` (default `5`)

## How to Test Each Feature
1. **Home & Deals**: Visit `/` — check hero carousel, 8 category tiles, Deal of the Day countdown, trending products, and testimonials.
2. **Catalog & Search**: Visit `/shop` — test autosuggest, recent searches, URL-synced filters (paper, finish, size, rating, price), sort, and pagination.
3. **PDP, Pincode, Reviews & Recs**: Open `/shop/royal-mysore-gold-foil-wedding-suite` — switch variants, click quantity slabs, test PIN `560053` vs `400001`, submit a review, vote Helpful, and click "Customize this design".
4. **Wishlist & Bag**: Heart items on `/shop`, visit `/wishlist`, move to bag, and test coupons (`VAJRA10`, `WELCOME150`, `BULK500`) in `/cart` or `BagDrawer`.
5. **Account, Rewards & Notifications**: Log in at `/login` (`aarav` / `1234`), visit `/account` to manage addresses, view order timeline/reorder/cancel, submit a misprint return, and check Vajra Rewards. Update an order in `/admin` to see the notification bell update.
