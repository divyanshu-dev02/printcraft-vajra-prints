# PrintCraft — Digital Prepress & E-Commerce Platform
> Built for **Vajra Prints**, Bengaluru (Prop: Gangadhara / Ganesh)

PrintCraft is an end-to-end commercial printing web platform designed to streamline 2D print design, 3D packaging previewing, laser cutting price estimations, and prepress order management.

---

## 🛠️ Tech Stack & Architecture

- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS, Lucide Icons
- **2D Design Studio:** Fabric.js (v6) engine with custom template layer architecture
- **3D Product Customizer:** Three.js / React Three Fiber (R3F) dynamic texture mapping
- **State Management:** Zustand
- **Database & Storage:** Supabase Postgres (`pg` driver, `shop_orders` table), Supabase Storage
- **Payments & Logistics:** Razorpay Checkout (UPI, Cards, Netbanking), Resend, Shiprocket

---

## 🚀 Key Features

1. **2D Design Studio (`/editor`):** Interactive canvas with prepress bleed lines (3mm trim margins), blank canvas reset, template library (Wedding, Visiting Cards, Certificates), and dynamic SVG/PNG layer handling.
2. **3D Packaging Customizer (`/customizer/box`):** Real-time 3D rigid box rendering. Supports live 2D-to-3D wrapper texture mapping and color theme reset logic.
3. **Laser Cutting Engine (`/laser-cutting`):** Instant SVG perimeter parsing and material dynamic pricing calculator.
4. **Staff Admin Dashboard (`/admin`):** Secure prepress pipeline queue (`PLACED` → `PAID` → `PROOFING` → `PRINTING` → `SHIPPED`) protected by staff authentication.
5. **Razorpay Checkout & Order Tracking (`/checkout`, `/orders/[orderNumber]`):** Server-validated order totals (including 18% GST and shipping), Razorpay modal checkout, HMAC-SHA256 signature & live capture verification (`/api/checkout/create-order`, `/api/checkout/verify-payment`, `/api/checkout/payment-failed`, `/api/checkout/webhook`), payment retry for unpaid `PLACED` orders, idempotent payment finalization, and persistent PostgreSQL order storage in Supabase (`shop_orders`).

---

## 👥 Platform Architecture & Engineering Team

Engineered in collaboration with the Department of Information Science & Engineering, **CMR Institute of Technology, Bengaluru**:

- **Ilmaan Khan** (1CR24IS079) — *Lead Architect & Full-Stack Systems* ([ilm2ankhan@gmail.com](mailto:ilm2ankhan@gmail.com))
- **Manish M** (1CR24IS096) — *UI/UX & Interactive Design Lead* ([manish.ise24@cmrit.ac.in](mailto:manish.ise24@cmrit.ac.in))
- **Divyanshu** (1CR24IS068) — *3D Graphics & Prepress Engineer* ([divyanshu.ise24@cmrit.ac.in](mailto:divyanshu.ise24@cmrit.ac.in))

---

## 🏃 Local Setup Instructions

```bash
# Clone the repository
git clone https://github.com/ilm2ankhan-maker/printcraft-vajra-prints.git

# Install dependencies
npm install

# Copy env template and fill in your credentials in .env.local
cp .env.example .env.local
```

### Database Setup (Supabase Postgres)

1. Open the **Supabase SQL Editor** for your project and run [`db/orders.sql`](db/orders.sql) to create the `shop_orders` table and indexes (`order_number`, `razorpay_order_id`, `user_id`, `created_at`).
2. *(Optional)* If migrating existing orders from a local `.data/orders.json` file, run:
   ```bash
   node scripts/migrate-orders-json-to-db.ts
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Environment Variables (`.env.local`)

Configure your Supabase Postgres and Razorpay credentials in `.env.local` (missing Razorpay keys return a configuration error during checkout):

```env
# Supabase Postgres (Transaction pooler port 6543 for runtime, Session pooler port 5432 for scripts)
DATABASE_URL=
DIRECT_URL=

# Razorpay Payment Gateway
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
# Required if using /api/checkout/webhook
RAZORPAY_WEBHOOK_SECRET=
```