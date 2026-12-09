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
- **Metadata & special routes**: `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/auth/callback/route.ts` (legacy Supabase callback stub that safely redirects `/`), `src/app/icon.png`, `src/app/icon.jpg`.
- **Admin routes (`/admin/*`)**: 12 routes (`admin`, `applications`, `cats`, `content`, `donations`, `logs`, `memorials`, `notifications`, `reports`, `users`, `vets`, `volunteers`) guarded by `src/app/admin/layout.tsx` (`userData?.role === "admin" || user.email === "catwaala@gmail.com"`).

## Edge Middleware (`src/middleware.ts`)

- Injects strict `Content-Security-Policy` (Firebase Auth/Firestore/Storage/Remote Config, Google Fonts, Google OAuth, reCAPTCHA, Web3Forms, Leaflet/OSM/CartoDB tiles, Unsplash), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.
- Excludes `api`, `_next/static`, `_next/image`, `favicon.ico`, and Next.js prefetch requests.
