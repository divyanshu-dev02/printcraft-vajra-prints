# UI/UX Polish Notes — PrintCraft (Vajra Prints)

## What Changed (Presentation & Styles Only)

1. **Design System & Accessibility ([src/app/globals.css](src/app/globals.css), [src/app/layout.tsx](src/app/layout.tsx))**
   - Added shared UI utility classes (`.btn-primary`, `.btn-secondary`, `.input-atelier`, `.skeleton-shimmer`) and smooth scrolling + global `:focus-visible` gold outline rings.
   - Enhanced root SEO metadata (`title.template`, `openGraph`, `twitter`) and added a keyboard-accessible "Skip to main content" link in `layout.tsx`.

2. **Navigation & Footer ([src/components/ui/Navbar.tsx](src/components/ui/Navbar.tsx), [src/components/ui/Footer.tsx](src/components/ui/Footer.tsx))**
   - Added `aria-label`, `aria-current="page"`, and `aria-expanded` attributes for desktop and mobile navigation.
   - Added the "Open 2D Design Studio" CTA inside the mobile dropdown menu so mobile users have direct access.
   - Improved text contrast on dark `#12161A` footer backgrounds (`#A29780` → `#B8AE9A`, `#827866` → `#9E9482`) and marked decorative icons `aria-hidden="true"`.

3. **Landing / Home Page ([src/app/page.tsx](src/app/page.tsx))**
   - Added a 5-card **Core Services** grid highlighting Wedding Cards, Visiting Cards, Certificates, 3D Packaging, and Laser Cutting, each linking to its corresponding studio/customizer.
   - Added a 4-step **Prepress Workflow (How It Works)** section.
   - Polished hero CTAs for mobile-first stacking, improved contrast on secondary text, and added `loading="lazy"` on portfolio product images.

4. **Studio & Customizer Interfaces ([src/components/editor/FabricEditor.tsx](src/components/editor/FabricEditor.tsx), [src/components/customizer/Box3DCustomizer.tsx](src/components/customizer/Box3DCustomizer.tsx), [src/app/(shop)/laser-cutting/page.tsx](src/app/(shop)/laser-cutting/page.tsx))**
   - Improved mobile/tablet responsiveness in `FabricEditor` (`min-h-[calc(100vh-120px)] lg:h-[calc(100vh-120px)]`, bounded mobile sidebar height) and `Box3DCustomizer` (`min-h-[360px] sm:min-h-[460px]`).
   - Added `aria-label`, `aria-pressed`, and `title` tooltips to canvas toolbar controls (color swatches, font selector, font size, layer order, delete, bleed guides, zoom) and the laser SVG upload input.

5. **Admin Pipeline & Cart Loading/Empty States ([src/app/admin/page.tsx](src/app/admin/page.tsx), [src/app/(shop)/cart/page.tsx](src/app/(shop)/cart/page.tsx))**
   - Added color-coded status badge pills (`PLACED`, `PAID`, `PROOFING`, `PRINTING`, `FINISHING`, `SHIPPED`, `DELIVERED`) alongside the existing stage `<select>` in `/admin`.
   - Added `.skeleton-shimmer` loading rows in `/admin` and skeleton layout in `/cart`, plus a cleaner empty-search state in `/admin`.

## Skipped Items (Per Strict UI-Only Rules)
- **Navbar `useEffect(() => setMounted(true), [])` lint error (`Navbar.tsx` line 28)** and **`account/page.tsx` / `login/page.tsx` / `useAuthStore.ts` lint errors**: Left untouched because fixing them requires modifying React hook/state synchronization logic or store types, which is outside presentation-only edits.
- **`npm run build` with Turbopack on Node `v26.13.0`**: Note that `package.json` on this branch runs `next build` (Turbopack), which may hit the Node v26 PostCSS worker exit issue unless run with `next build --webpack` or Node 20/22.
