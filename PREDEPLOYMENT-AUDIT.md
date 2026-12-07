# PrintCraft pre-deployment audit

**Release decision** · Hold. The application builds and the local simulated purchase and proof workflow runs end to end. Production checkout, order tracking, and staff operations remain disabled pending a persistent backend and real provider configuration.

## Environment and build

Neither `.env` nor `.env.local` exists in the checkout. The following keys were also absent from the process environment. Values were never printed.

| Service | Missing keys | Observed behavior |
| --- | --- | --- |
| Database | `DATABASE_URL` | A Prisma schema exists. Runtime orders and seeded records use a Node process-local store. No persisted order, migration, backup, or restart test passed. |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The storage helper falls back to a browser data URL when configuration is absent or upload fails. No live storage or policy check ran. |
| Razorpay | `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | The explicit local demo simulates payment. Production checkout is disabled. |
| Resend | `RESEND_API_KEY` | The demo marks proof dispatch as simulated. No message was sent to an external recipient. |
| Shiprocket | `SHIPROCKET_API_USER`, `SHIPROCKET_API_PASSWORD` | The demo generates synthetic shipment information. Carrier tracking remains unverified. |
| Public base URL | `NEXT_PUBLIC_APP_URL` | The existing email helper falls back to a localhost proof URL. |
| Local staff demo | `PRINTCRAFT_ENABLE_DEMO`, `STAFF_ADMIN_ID`, `STAFF_ADMIN_PASSWORD` | The separate loopback test process used temporary credentials. Production ignores the demo flag. |

The installed Prisma CLI is `8.0.0-rc.33` and returned `CLI.UNKNOWN_COMMAND` for the legacy `prisma validate` command. The Next.js production build does not exercise the database configuration.

## Browser and API verification

Chrome DevTools Protocol captured page exceptions, console warnings, failed requests, image decode state and viewport overflow. The production route sweep included all six catalog slugs. Local demo checks used synthetic orders and a 390 px mobile viewport alongside desktop testing.

| Route or feature | Result | Evidence and limits |
| --- | --- | --- |
| Home, header, footer | Pass locally | Home WebGL canvas mounted. Mobile drawer opened and navigated to the catalog. Internal header and footer routes were inventoried and loaded. Cart badge showed 300 units after combining studio and catalog items. Telephone, mailto and external handoffs were inventoried. |
| Catalog and product details | Pass locally | All six details rendered. Category filters, search, price sorting, paper and finish options, quantity and price updates, catalog add-to-cart and Studio links were checked. The 3D customizer route also rendered. |
| 2D studio | Pass locally | All seven categories switched without remount exceptions. Two wedding templates, blank reset, text and shape creation, image import, typeface and color controls, undo and redo, zoom, bleed and safe-zone guides, PDF export, cart and 3D texture handoff were exercised. |
| 3D box | Pass locally with a warning | Orbit input, dimensions, ivory, emerald and kraft presets, changing color and closure, studio texture mapping, and add-to-cart were exercised. The mapped texture and two-piece closure appeared in cart metadata. The installed React Three Fiber renderer emits a Three.js Clock deprecation warning. |
| Laser cutting | Pass for tested SVG | A 100 × 50 mm rectangle uploaded as SVG measured 300 mm of cut path and 50 cm² of stock. The 5 mm acrylic choice propagated to the quote and cart. Preset controls and the preview rendered. SVGs with unsupported constructs require flattening in the source editor. DXF is no longer presented as measurable. |
| Cart | Pass locally | Reload preserved state. Quantity increase and decrease and removal worked. One combined cart showed ₹1,896 subtotal, ₹341 GST, ₹120 courier and ₹2,357 total. |
| Checkout | Pass in demo, blocked in production | Invalid form input was rejected. Create-order and verification succeeded with a synthetic payment. Repeating verification was idempotent. Chrome redirected to the generated order after clearing the cart. |
| Tracking and proof | Pass in demo, blocked in production | Order details loaded after payment. Proof revision and approval passed through the API. Chrome opened the review page and submitted approval. Production order data requests intentionally returned HTTP 503. |
| Staff | Pass in demo, blocked in production | Browser login, order search, status filtering, status changes and simulated proof dispatch passed. Staff sign-out also passed through the API. Production staff order access is intentionally disabled. |
| About and contact | Pass locally | Desktop and mobile pages rendered. The contact form opened a prefilled email draft after validation. Delivery remains an action in the user's mail client. |

No uncaught page exceptions, hydration errors or broken images were observed in the production route sweep after the studio fix. The two intentional production order API 503s and the React Three Fiber deprecation warning mean the requested zero-warning and zero-failed-request release gate is still unmet.

## Performance and security

- The 390 px editor's observed encoded JavaScript resource total fell from approximately 695 KB to 529 KB after deferring the PDF module. Chrome resource totals can include prefetched chunks. This is an observed browser sample, not an initial-entry bundle budget.
- Catalog and storefront images use responsive Next.js Image sizes. Cart previews preserve data URLs and previously saved external URLs.
- A short headless home sample measured 61 animation callbacks per second with a longest interval of 17 ms. The home canvas was removed after client navigation. This sample does not establish 60 fps on target devices or absence of retained graphics memory on repeated navigation.
- The compiled client JavaScript scan found no matches for the former staff password, client-side admin authentication flag, or the tested server-only credential names.
- The old staff credential existed in public source history. Rotate it wherever it was reused. Live customer ownership, staff identity, authorization, server-calculated prices, durable order and payment state, and proof artifact access are release blockers.

## Changes by file

| Files | Change |
| --- | --- |
| `src/app/admin/page.tsx`, `src/app/api/admin/session/route.ts`, `src/app/api/admin/orders/route.ts`, `src/lib/staff-session.ts` | Removed browser credentials, added server-side credential checks and an HTTP-only local session, and gated staff order reads and writes. |
| `src/lib/demo-commerce.ts`, `src/lib/orderStore.ts`, `src/app/api/checkout/`, `src/app/api/orders/`, `src/lib/razorpay.ts`, `src/lib/resend.ts`, `src/lib/shiprocket.ts` | Scoped simulated order APIs to opted-in local development, associated each created payment order with its local order, and made duplicate successful verification idempotent. |
| `src/app/(shop)/checkout/page.tsx`, `src/app/(shop)/cart/page.tsx` | Removed prefilled customer data, validated required checkout fields, fixed the redirect race after cart clearing, and labelled quantity controls. |
| `src/components/editor/FabricEditor.tsx`, `src/lib/pdfExport.ts` | Isolated the Fabric canvas from React-managed DOM, fixed category and template switching, added undo and redo, deferred the PDF library, and exported explicit trim and bleed boxes. |
| `src/app/(shop)/laser-cutting/page.tsx`, `src/lib/laser-svg.ts` | Replaced fabricated cut lengths and dimensions with SVG geometry measurements and physical stock area. Cached the canvas path and paused the animation loop when simulation is off. |
| `next.config.ts`, `src/app/page.tsx`, `src/app/(shop)/products/`, `src/components/Background3D.tsx`, `src/components/customizer/Box3DCustomizer.tsx` | Added responsive image optimization and catalog sorting, removed frame-dependent envelope drift, and selected the supported PCF shadow type. |
| `src/app/(shop)/contact/page.tsx` | Replaced a simulated success message with an email draft handoff. |
| `src/app/layout.tsx`, `src/components/ui/Navbar.tsx`, shop pages and shared utilities | Cleaned up lint warnings and corrected proof fetch dependencies. |

## Remaining release steps

1. Wire persistent order, payment and design data to Postgres. Align the Prisma tooling and schema, add migrations, configure Supabase access policies and test against a separate staging database and storage bucket.
2. Enforce product and quote validation and server-side pricing. Implement real staff identity and order-scoped customer proof access. Verify payment capture and retry behavior with Razorpay test keys, then configure live credentials.
3. Verify the Resend sender domain against its required DNS records and send a staging proof. Configure Shiprocket test or approved staging credentials and pickup details, and confirm actual tracking updates.
4. Select the hosting project, configure the server-side secrets and public keys at the correct scope, set `NEXT_PUBLIC_APP_URL` to the final HTTPS origin, and verify the hosting DNS records and TLS. The required record values depend on the chosen project and domain.
5. Re-run the full browser and provider flow on staging. Close the Three.js deprecation warning and measure WebGL performance and disposal on representative devices before authorizing production deployment.

## Final command output

Terminal progress carriage returns and trailing padding are normalized below.

### `npx tsc --noEmit`

Exit 0 with no output.

### `npm run lint`

Exit 0.

```text

> project@0.1.0 lint
> eslint

```

### `npm run build`

Exit 0.

```text

> project@0.1.0 build
> next build --webpack

▲ Next.js 16.4.5 (webpack)
✓ Running next.config.ts took 22ms

  Creating an optimized production build ...
✓ Compiled successfully in 2.0s
  Running TypeScript ...
  Finished TypeScript in 1219ms ...
  Collecting page data using 9 workers ...
  Generating static pages using 9 workers (0/17) ...
  Generating static pages using 9 workers (4/17)
  Generating static pages using 9 workers (8/17)
  Generating static pages using 9 workers (12/17)
✓ Generating static pages using 9 workers (17/17) in 234ms
  Finalizing page optimization ...
  Collecting build traces ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /about
├ ○ /admin
├ ƒ /api/admin/orders
├ ƒ /api/admin/session
├ ƒ /api/checkout/create-order
├ ƒ /api/checkout/verify-payment
├ ƒ /api/orders/[orderNumber]
├ ƒ /api/orders/[orderNumber]/proof
├ ○ /cart
├ ○ /checkout
├ ○ /contact
├ ○ /customizer/box
├ ○ /editor
├ ○ /laser-cutting
├ ƒ /orders/[orderNumber]
├ ƒ /orders/[orderNumber]/proof
├ ○ /products
└ ƒ /products/[slug]


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

```
