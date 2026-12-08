# PrintCraft — Digital Prepress & E-Commerce Platform
> Built for **Vajra Prints**, Bengaluru (Prop: Gangadhara / Ganesh)

🌐 **Live Deployment:** [https://printcraft-vajra-prints.vercel.app](https://printcraft-vajra-prints.vercel.app)

PrintCraft is an end-to-end commercial printing web platform designed to streamline 2D print design, 3D packaging previewing, laser cutting price estimations, and prepress order management.


The [isolated migration demo](migration/README.md) includes a Vite storefront, a NestJS demo API, and instructions for a local submission walkthrough. The Next.js app described below is the shared team project.

---

## 🛠️ Tech Stack & Architecture

- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS, Lucide Icons
- **2D Design Studio:** Fabric.js (v6) engine with custom template layer architecture
- **3D Product Customizer:** Three.js / React Three Fiber (R3F) dynamic texture mapping
- **State Management:** Zustand
- **Database & Storage:** Prisma, Supabase
- **Payments & Logistics:** Razorpay Checkout (UPI, Cards, Netbanking), Resend, Shiprocket

---

## 🚀 Key Features

1. **2D Design Studio (`/editor`):** Interactive canvas with prepress bleed lines (3mm trim margins), blank canvas reset, template library (Wedding, Visiting Cards, Certificates), and dynamic SVG/PNG layer handling.
2. **3D Packaging Customizer (`/customizer/box`):** Real-time 3D rigid box rendering. Supports live 2D-to-3D wrapper texture mapping and color theme reset logic.
3. **Laser Cutting Engine (`/laser-cutting`):** Instant SVG perimeter parsing and material dynamic pricing calculator.
4. **Myntra-Style Storefront (`/shop`, `/shop/[slug]`, `/wishlist`):** 16+ seeded print products across 8 categories with URL-synced multi-facet filters (category, price, paper, finish, size, rating), live autosuggest & recent searches, image gallery zoom, server-calculated variant & quantity-slab pricing, 6-digit pincode delivery checker, verified-buyer reviews with helpful votes, recommendations, and JSON-LD `Product` schema.
5. **Slide-Over Bag, Coupons & Vajra Rewards (`/cart`, `/checkout`, `/account`):** Server-verified promo codes (`POST /api/shop/coupons`), free-shipping progress bar, saved addresses, order timeline, reorder, `PLACED` order cancellation, misprint return/reprint requests, and Silver/Gold/Platinum **Vajra Rewards** points ledger + checkout redemption.
6. **Deals, Notifications & Mobile PWA (`/`):** Hero carousel, Deal of the Day live countdown, in-app notification bell + Resend email helper, mobile bottom tab bar, and installable PWA manifest.
7. **Staff Admin Dashboard (`/admin`):** Secure prepress pipeline queue (`PLACED` → `PAID` → `PROOFING` → `PRINTING` → `SHIPPED`) with review moderation, return/reprint approvals, and deal banner management.
8. **Razorpay Checkout & Order Tracking (`/checkout`, `/orders/[orderNumber]`):** Server-validated order totals (including 18% GST and shipping), Razorpay modal checkout, HMAC-SHA256 signature & live capture verification (`/api/checkout/create-order`, `/api/checkout/verify-payment`, `/api/checkout/payment-failed`, `/api/checkout/webhook`), payment retry for unpaid `PLACED` orders, and persistent local order storage (`.data/orders.json`).

See [FEATURES_NOTES.md](FEATURES_NOTES.md) for the full feature inventory and test walkthrough.

---

## Contributors

Engineered in collaboration with the Department of Information Science & Engineering, **CMR Institute of Technology, Bengaluru**:

- **[Divyanshu](https://github.com/divyanshu-dev02)** (1CR24IS068) — *Lead Full-Stack, 3D Graphics & E-Commerce Systems* ([divyanshu.ise24@cmrit.ac.in](mailto:divyanshu.ise24@cmrit.ac.in))
- **Ilmaan Khan** (1CR24IS079) — *Full-Stack Systems & Architecture* ([ilm2ankhan@gmail.com](mailto:ilm2ankhan@gmail.com))
- **Manish M** (1CR24IS096) — *UI/UX & Interactive Design Lead* ([manish.ise24@cmrit.ac.in](mailto:manish.ise24@cmrit.ac.in))

---

## 🏃 Local Setup Instructions

```bash
# Clone the repository
git clone https://github.com/ilm2ankhan-maker/printcraft-vajra-prints.git

# Install dependencies
npm install

# Run development server
npm run dev
```

### Demo Accounts & Test Coupons

- **Customer Demo Account (`/login`):** User ID `aarav` / Password `1234` (preloaded with `350` Vajra Rewards points & saved Bengaluru address)
- **Server-Verified Promo Codes (`/cart` & Bag Drawer):** `VAJRA10` (10% off up to ₹500), `WELCOME150` (₹150 off above ₹1,000), `BULK500` (₹500 off above ₹3,000), `WEDDING20` (20% off above ₹2,500)
- **Pincode Serviceability Test:** `560053` (Bengaluru Express 24–48h, ₹60) | `400001` (Mumbai, ₹120)

### Environment Variables (`.env.local`)

See [.env.example](.env.example) for the full list. Key variables for Razorpay & Supabase Postgres:

```env
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id
# Optional: required only if using /api/checkout/webhook
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```