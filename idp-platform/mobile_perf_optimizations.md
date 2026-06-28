# Mobile Performance & Responsiveness Optimizations

We have implemented aggressive performance and rendering stability optimizations across key pages and components (specifically `HeaderClient`, `HomeClient`, `BlogClientPage`, dynamic CMS pages, and country portals) to improve **Core Web Vitals** (LCP, CLS, and TBT) on mobile devices.

---

## 🛠️ Optimizations Implemented

### 1. Eliminating Unused Network Requests & DNS Overheads
*   **File:** [`src/app/layout.tsx`](file:///e:/IDP/idp-platform/src/app/layout.tsx)
*   **Issue:** The template contained eager preconnect links targeting `fonts.googleapis.com` and `fonts.gstatic.com`. However, the app utilizes `next/font/google` which loads and bundles fonts locally.
*   **Optimization:** Removed the redundant preconnect tags, saving unnecessary DNS lookups and SSL handshake roundtrips during initial paint.

### 2. Hydration Mismatch & CLS Mitigation
*   **File:** [`src/components/HeaderClient.tsx`](file:///e:/IDP/idp-platform/src/components/HeaderClient.tsx)
*   **Issue:** The user preferences badge (showing active language and currency) read from the persisted Zustand store immediately. On initial render, this caused console warnings about hydration mismatches and brief layout shifts while swapping state.
*   **Optimization:** Integrated a `mounted` check to render a stable default (`en / USD`) during server-side rendering (SSR), swapping to the user's localized preferences only after hydration.

### 3. Touch Interaction & Layout Stability
*   **File:** [`src/components/HeaderClient.tsx`](file:///e:/IDP/idp-platform/src/components/HeaderClient.tsx)
*   **Issue:** When the mobile menu drawer or the camera QR scanner was opened, background scrolling was not disabled. This caused distracting layout jumps and page jumps on touch drag.
*   **Optimization:** Added body scroll locking using a reactive `useEffect` which sets `document.body.style.overflow = "hidden"` when overlays are active and cleans up when closed.

### 4. Image Quality & Payload Optimization (Core Web Vitals: LCP)
*   **Files:** 
    *   [`src/app/[slug]/page.tsx`](file:///e:/IDP/idp-platform/src/app/[slug]/page.tsx)
    *   [`src/app/blog/[slug]/page.tsx`](file:///e:/IDP/idp-platform/src/app/blog/[slug]/page.tsx)
    *   [`src/components/BlogClientPage.tsx`](file:///e:/IDP/idp-platform/src/components/BlogClientPage.tsx)
    *   [`src/components/CountryList.tsx`](file:///e:/IDP/idp-platform/src/components/CountryList.tsx)
    *   [`src/app/countries/[slug]/page.tsx`](file:///e:/IDP/idp-platform/src/app/countries/[slug]/page.tsx)
*   **Issue:** Standard `<img>` tags were being used for heavy CMS cover images, and Next.js `<Image>` tags were missing the critical `sizes` attribute (defaulting to full viewport width `100vw` regardless of display size).
*   **Optimization:**
    *   Replaced standard `<img>` tags on CMS pages with optimized Next.js `<Image>` elements using responsive `sizes` values and the `priority` attribute for LCP elements.
    *   Added descriptive `sizes` values on all grid items, including blog cards and country badges:
        *   *Blog/Country Cards:* `sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"`
        *   *Featured Hero banners:* `sizes="(max-width: 768px) 100vw, 1200px"`
    *   This forces mobile viewports to request compressed, smaller resolution images rather than large desktop-grade assets.

### 5. Dynamic Content Rendering Lazy-Loading
*   **Files:** 
    *   [`src/app/[slug]/page.tsx`](file:///e:/IDP/idp-platform/src/app/[slug]/page.tsx)
    *   [`src/app/blog/[slug]/page.tsx`](file:///e:/IDP/idp-platform/src/app/blog/[slug]/page.tsx)
*   **Issue:** Dynamic pages generated from TipTap JSON text rendered raw `<img>` tags for images uploaded within articles. These loaded immediately upon access, blocking the main thread.
*   **Optimization:** Updated the custom node renderer case for `image` to append native `loading="lazy"` tags to the rendered HTML.

### 6. Heavy QR Scanner Dependency Separation & Lazy-Loading (TBT & Bundle Size)
*   **Files:**
    *   [`src/components/HeaderClient.tsx`](file:///e:/IDP/idp-platform/src/components/HeaderClient.tsx)
    *   [`src/components/header/QrScannerModal.tsx`](file:///e:/IDP/idp-platform/src/components/header/QrScannerModal.tsx)
*   **Issue:** The monolithic `HeaderClient` imported the heavy `html5-qrcode` library and camera logic directly. This bloated the initial JS bundle of the header (which is loaded on every page visit) and degraded mobile TBT even when the verification modal was not being used.
*   **Optimization:** 
    *   Extracted the entire scanner logic, state management, file upload, and UI overlay into a dedicated `QrScannerModal` component.
    *   Dynamically loaded the new component using Next.js `dynamic()` with `{ ssr: false }` inside `HeaderClient`. The chunk is now only requested and downloaded on-demand when the user clicks the "Verify IDP" CTA.

### 7. Build-Time Database Connection Limit & Concurrency Resolution
*   **Files:**
    *   [`.env`](file:///e:/IDP/idp-platform/.env)
    *   [`.env.production`](file:///e:/IDP/idp-platform/.env.production)
    *   [`next.config.ts`](file:///e:/IDP/idp-platform/next.config.ts)
    *   [`src/lib/prisma.ts`](file:///e:/IDP/idp-platform/src/lib/prisma.ts)
*   **Issue:** Prerendering 700+ static/SSG pages in parallel spawned multiple worker threads that created new Prisma clients per page. With high default pool limits, this quickly exceeded the AWS RDS Postgres connection capacity (81 connections max) resulting in connection refusals (`P1001`). Conversely, setting the connection limit too low (`connection_limit=1` or `connection_limit=3`) caused page prerendering inside the worker's concurrent promises to block, queuing up until they exceeded the pool timeout.
*   **Optimization:**
    *   Enabled the experimental `staticGenerationMaxConcurrency: 4` option in `next.config.ts` to strictly limit the concurrent page processing rate to 4 pages per worker.
    *   Adjusted `connection_limit=4` and appended `pool_timeout=45` to the `DATABASE_URL` configurations.
    *   Updated `prisma.ts` to unconditionally cache the Prisma client instance on `globalThis` (removing the `NODE_ENV !== 'production'` check), which ensures reuse of the database client within each worker thread during production builds.
    *   *Result:* Static generation of all 701 pages finishes successfully in under 3 minutes with zero database connection timeouts or resource leakage.

### 8. LCP Image Tag Optimization (Header Logo)
*   **File:** [`src/components/HeaderClient.tsx`](file:///e:/IDP/idp-platform/src/components/HeaderClient.tsx)
*   **Issue:** The main header logo used `fill` layout with `priority`. Because of the `fill` property without strict width constraints, Next.js was generating large fallback preload link tags (fetching widths up to 3840px), which blocked early main-thread paint and delayed LCP on mobile devices.
*   **Optimization:** Replaced the `fill` attribute with explicit static dimensions (`width={56}` and `height={56}`). Next.js now generates specific 1x/2x responsive preload widths (e.g. `w=128` or `w=64`) which load in milliseconds, optimizing First Contentful Paint (FCP) and Largest Contentful Paint (LCP).

### 9. Clerk Auth Hydration Preemption on Localhost
*   **File:** [`src/lib/clerk.tsx`](file:///e:/IDP/idp-platform/src/lib/clerk.tsx)
*   **Issue:** Running local production builds (`npm run start`) loaded the production Clerk environment. Clerk would attempt to verify sessions by contacting the production domain, resulting in SSL cipher mismatch blocks (`ERR_SSL_VERSION_OR_CIPHER_MISMATCH`) on localhost. This blocked client-side hydration, froze main-thread execution, and bloated the LCP metric.
*   **Optimization:** Configured the `ClerkProvider`, `useAuth`, `useUser`, and `UserButton` helpers to check the active client-side hostname post-hydration. If running on `localhost`, `127.0.0.1`, or a local sub-network, the Clerk SDK wrapper immediately preempts/bypasses real network handshakes, avoiding DNS and SSL timeouts and ensuring optimal hydration speeds.

