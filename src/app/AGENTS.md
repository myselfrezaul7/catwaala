# App Router & Middleware Context (`src/app/`)

> Parent router: `AGENTS.md` | Deep specs: `docs/context/architecture.md`, `docs/context/firebase-and-security.md`

## Root Layout & Provider Stack (`src/app/layout.tsx`)

Providers wrap children strictly in this order:
`AuthProvider` → `FavoritesProvider` → `ThemeProvider` → `LanguageProvider` → `RemoteConfigProvider`

Global shell inside `ThemeProvider`:
- `PetBhaiBanner` & `PWAInstallPrompt` (both gated to `/` homepage only)
- `Header` (`pt-20` offset on `<main>`, `pb-24 md:pb-0` to clear mobile bottom nav)
- `PageTransition` → `{children}` → `Footer` → `EmergencyFAB` → `Toaster`

## Route Structure Notes

- **Public pages**: `/`, `/adopt`, `/adopt/[id]` (plus `opengraph-image.tsx`), `/adoption-form` (printable A4 form with watermark), `/community`, `/dashboard`, `/donate`, `/faq`, `/find-vet`, `/login`, `/memorial`, `/profile`, `/quiz`, `/report`, `/resources/[slug]` (`layout.tsx` + `page.tsx`), `/signup`, `/volunteer`.
- **Metadata & special routes**: `src/app/robots.ts` (blocks crawler query/auth traps), `src/app/sitemap.ts` (`revalidate = 86400`), `src/app/icon.png`, `src/app/icon.jpg`.
- **SSG & ISR rules**: `/resources/[slug]` (`dynamicParams = false`, `generateStaticParams()`) compiles as `●` SSG, while `/adopt/[id]` + `opengraph-image.tsx` use `generateStaticParams()` with `revalidate = 3600` / `86400`. Keep dynamic query-string reading (`useSearchParams`) inside `"use client"` components wrapped in `<Suspense>`.
- **Admin routes (`/admin/*`)**: 12 routes (`admin`, `applications`, `cats`, `content`, `donations`, `logs`, `memorials`, `notifications`, `reports`, `users`, `vets`, `volunteers`) guarded by `src/app/admin/layout.tsx` (`userData?.role === "admin" || user.email === "catwaala@gmail.com"`).

## Edge Headers & Redirects (`next.config.mjs`)

- Static `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and redirects (`/auth/callback` → `/`, `/resources/local-vet-directory` → `/find-vet`) are served directly by Vercel Edge CDN via `next.config.mjs` (`headers()` / `redirects()`) at **0 Fluid CPU cost** (do not re-add global `middleware.ts`).
