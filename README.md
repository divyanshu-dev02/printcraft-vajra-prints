# PrintCraft — Digital Prepress & E-Commerce Platform

Built for **Vajra Prints**, Bengaluru (Prop. Gangadhara / Ganesh).

🌐 **Live deployment:** [printcraft-vajra-prints.vercel.app](https://printcraft-vajra-prints.vercel.app)

PrintCraft brings together 2D print design, 3D packaging previews, laser cutting estimates, an online print shop, and prepress order management.

The [isolated migration demo](migration/README.md) includes a Vite storefront and NestJS demo API. The Next.js application described here is the shared team project.

## Tech stack

- Next.js App Router and TypeScript
- Tailwind CSS and Lucide icons
- Fabric.js for the 2D design studio
- Three.js / React Three Fiber for 3D product customization
- Zustand for client-side state
- Supabase Postgres for persistent orders; Supabase Storage
- Razorpay for payments; Resend and Shiprocket integrations

## Features

1. **2D Design Studio** at `/editor`: canvas editing, prepress bleed lines, templates, and SVG/PNG layers.
2. **3D Packaging Customizer** at `/customizer/box`: live 3D box previews with mapped artwork.
3. **Laser Cutting Engine** at `/laser-cutting`: SVG perimeter parsing and material pricing.
4. **Print Shop** at `/shop`: product catalog, category and variant filters, image galleries, delivery checks, reviews, and recommendations.
5. **Cart and Checkout** at `/cart` and `/checkout`: sign-in is required before adding an item to the cart or proceeding to checkout. After sign-in, shoppers return to the page they were trying to open. Includes coupon validation, shipping calculation, rewards, and saved addresses.
6. **Order Tracking** at `/orders/[orderNumber]`: order status, payment retry, proof review, and customer order history.
7. **Admin Dashboard** at `/admin`: staff can review persisted customer orders, update the prepress pipeline, moderate reviews, and manage deals. New orders appear automatically as the dashboard refreshes every 15 seconds.
8. **Razorpay Checkout**: server-calculated order totals, payment signature and capture verification, and payment retry for unpaid orders. Orders are stored in Supabase Postgres in the `shop_orders` table and are available in the admin dashboard.
9. **Deals and PWA**: homepage deal banners, notifications, mobile navigation, and an installable web app.

## Local setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/ilm2ankhan-maker/printcraft-vajra-prints.git
cd printcraft-vajra-prints
npm install
cp .env.example .env.local
```

Configure the environment variables in `.env.local`, then create the order table in your Supabase project:

1. Open the Supabase SQL Editor.
2. Run [`db/orders.sql`](db/orders.sql) to create `shop_orders` and its indexes.
3. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Sign-in and admin access

- A customer demo account is available at `/login`: user ID `aarav`, password `1234`.
- In development, the admin demo login at `/admin` is user ID `vajra_admin`, password `vajra2026`.
- Production admin access must use `ADMIN_STAFF_ID` and `ADMIN_STAFF_PASSWORD` environment variables. Set them in your deployment environment; do not use the development demo credentials in production.

### Environment variables

See [`.env.example`](.env.example) for the full list. Configure the relevant values for your setup:

```env
# Supabase Postgres
DATABASE_URL=
DIRECT_URL=

# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_WEBHOOK_SECRET=

# Admin staff login (required in production)
ADMIN_STAFF_ID=
ADMIN_STAFF_PASSWORD=
```

Razorpay credentials are needed to complete payment checkout. Without valid credentials, checkout will report a payment configuration error.

## Demo shop data

- Promo codes: `VAJRA10`, `WELCOME150`, `BULK500`, and `WEDDING20` (subject to each coupon's eligibility rules).
- Delivery PIN examples: `560053` and `400001`.

## Contributors

Engineered in collaboration with the Department of Information Science & Engineering, **CMR Institute of Technology, Bengaluru**:

- **[Divyanshu](https://github.com/divyanshu-dev02)** (1CR24IS068) — Lead Full-Stack, 3D Graphics & E-Commerce Systems ([divyanshu.ise24@cmrit.ac.in](mailto:divyanshu.ise24@cmrit.ac.in))
- **Ilmaan Khan** (1CR24IS079) — Full-Stack Systems & Architecture ([ilm2ankhan@gmail.com](mailto:ilm2ankhan@gmail.com))
- **Manish M** (1CR24IS096) — UI/UX & Interactive Design Lead ([manish.ise24@cmrit.ac.in](mailto:manish.ise24@cmrit.ac.in))