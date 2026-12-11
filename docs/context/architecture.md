# Catwaala System Architecture (Layer 3)

> Entry router: [../../AGENTS.md](../../AGENTS.md) | App router guide: [../../src/app/AGENTS.md](../../src/app/AGENTS.md)

## 1. Technology Stack & Runtime

| Layer | Technology | Notes |
| :--- | :--- | :--- |
| Framework | Next.js 15 (`^15.1.0`), React 18, TypeScript strict | App Router in `src/app/`, path alias `@/*` → `./src/*` (`tsconfig.json`) |
| Styling & Motion | Tailwind CSS (`^3.4.1`), Framer Motion (`^11.18.2`), `lucide-react`, Embla Carousel | Custom `ease-fluid` curve in `tailwind.config.ts`; GPU compositor classes in `src/app/globals.css` |
| Backend & Auth | Firebase (`^10.12.2`) via `src/utils/firebase.ts` | Auth (Google + Email), Firestore, Storage, Remote Config (`remote_config.json`), Analytics |
| Email & Forms | Web3Forms (`src/lib/web3forms.ts`), `react-google-recaptcha`, `zod` (`^4.4.3`) | Server/client email relay for adoption/contact notifications |
| Maps & 3D | Leaflet / `react-leaflet` (location picker), Three.js (`src/components/3d/`) | 3D Rainbow Bridge canvas on `/memorial` |
| PWA & Hosting | `@ducanh2912/next-pwa`, Vercel (`vercel.json`), Firebase config (`firebase.json`) | PWA disabled in `NODE_ENV === "development"` (`next.config.mjs`) |

> **Important Legacy Warning**: `supabase_schema.sql`, `supabase_updates.sql`, `seed.sql`, and `.env.local.example` are **unused legacy Supabase artifacts** (`/auth/callback` redirects to `/` via Edge `redirects()` in `next.config.mjs`). All active persistence uses Firebase.

---

## 2. Complete App Router Map (`src/app/`)

### Public & Authenticated User Routes

| Route | Directory / File | Purpose |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Hero (newborn kitten portrait), `SuccessStories`, `PromoPetBhai`, `HomepageStats`, CTA |
| `/adopt` | `src/app/adopt/page.tsx` | Adoption showcase & community portal (`src/components/adopt/AdoptPageContent.tsx`) |
| `/adopt/[id]` | `src/app/adopt/[id]/page.tsx` (+ `opengraph-image.tsx`) | Individual cat profile (`●` SSG + 1h ISR / 24h OG ISR via `generateStaticParams()`) |
| `/adoption-form` | `src/app/adoption-form/page.tsx` | Printable A4 adoption application with watermark |
| `/community` | `src/app/community/page.tsx` | Community updates & rescue stories |
| `/dashboard` | `src/app/dashboard/page.tsx` | User dashboard (saved favorites, reports, memorials) |
| `/donate` | `src/app/donate/page.tsx` | Donation channels & impact info |
| `/faq` | `src/app/faq/page.tsx` | Accordion FAQ (`@radix-ui/react-accordion`) |
| `/find-vet` | `src/app/find-vet/page.tsx` | 64-district Bangladesh veterinary directory (`VetFinder.tsx`) |
| `/login` | `src/app/login/page.tsx` | Google OAuth + Email/Password sign-in & sign-up with reCAPTCHA & lockout |
| `/memorial` | `src/app/memorial/page.tsx` | Rainbow Bridge 3D scene & tribute wall (`MemorialService.ts`) |
| `/profile` | `src/app/profile/page.tsx` | User profile & avatar management (`ProfileService.ts`) |
| `/quiz` | `src/app/quiz/page.tsx` | Cat matchmaker quiz (`src/data/quiz.ts`) |
| `/report` | `src/app/report/page.tsx` | Stray rescue report form with Leaflet `LocationPicker` & photo upload |
| `/resources/[slug]` | `src/app/resources/[slug]/page.tsx` (+ `layout.tsx`) | Markdown care guides (`●` SSG via `generateStaticParams()`, client UI in `src/components/resources/ResourceDetailClient.tsx`) |
| `/signup` | `src/app/signup/page.tsx` | Registration entry |
| `/volunteer` | `src/app/volunteer/page.tsx` | Volunteer registration (`VolunteerService.ts`) |

### Admin Console Routes (`/admin/*`)

Guarded by `src/app/admin/layout.tsx` (`userData?.role === "admin" || user.email === "catwaala@gmail.com"`):
- `src/app/admin/page.tsx` (overview + Recharts analytics)
- `src/app/admin/applications/page.tsx` (adoption review)
- `src/app/admin/cats/page.tsx` (adoptable cat CRUD)
- `src/app/admin/content/page.tsx` (CMS/homepage metrics)
- `src/app/admin/donations/page.tsx` (donation tracking)
- `src/app/admin/logs/page.tsx` (audit trail from `AuditService.ts`)
- `src/app/admin/memorials/page.tsx` (tribute moderation)
- `src/app/admin/notifications/page.tsx` (announcements)
- `src/app/admin/reports/page.tsx` (rescue report triage)
- `src/app/admin/users/page.tsx` (user directory)
- `src/app/admin/vets/page.tsx` (custom vet overrides in Firestore)
- `src/app/admin/volunteers/page.tsx` (volunteer review)

---

## 3. Root Provider & State Architecture (`src/contexts/`)

1. `AuthContext.tsx` (`src/contexts/AuthContext.tsx`): Firebase Auth listener + auto-creates `users/{uid}` document + client login rate limit.
2. `FavoritesContext.tsx` (`src/contexts/FavoritesContext.tsx`): Real-time `onSnapshot` sync on `users/{uid}.favorites` for signed-in users, merged from `localStorage` (`catwaala_favorites`) upon login.
3. `ThemeProvider` (`src/components/theme/theme-provider.tsx`): `next-themes` class-based dark/light toggle (`defaultTheme="system"`).
4. `LanguageContext.tsx` (`src/contexts/LanguageContext.tsx`): `en` / `bn` dictionary in `src/i18n/translations.ts`, persisted in `localStorage` (`language`).
5. `RemoteConfigContext.tsx` (`src/contexts/RemoteConfigContext.tsx`): Activates Firebase Remote Config flags on mount.

---

## 4. Static & Seed Data (`src/data/`)

- `src/data/vets.ts` — Canonical 64-district Bangladesh vet directory (`MOCK_VET_CLINICS`, 97 verified clinics).
- `src/data/cats.ts`, `src/data/memorials.ts`, `src/data/posts.ts`, `src/data/quiz.ts`, `src/data/resources.ts` — Seed & editorial content.
- `src/data/bd-vets.ts` & `src/data/vetsData.json` — Legacy vet datasets kept for seed scripts (`scripts/seed-vets.ts`, `scripts/seed-cats.ts`); runtime directory reads `src/data/vets.ts` via `src/services/VetService.ts`.

---

## 5. Next.js Build & Environment Config

- `next.config.mjs`: Enables `formats: ["image/avif", "image/webp"]`, `experimental.optimizePackageImports` (`lucide-react`, `framer-motion`, `date-fns`, `embla-carousel-react`), `poweredByHeader: false`, and `compiler.removeConsole` (excluding `error`) in production.
- Required public env keys: `NEXT_PUBLIC_FIREBASE_*`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` (`.env.example`), `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY`.
