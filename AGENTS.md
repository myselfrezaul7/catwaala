# Catwaala — Agent Context Router (Layer 1)

**Catwaala** is Bangladesh's dedicated stray cat rescue, adoption, 64-district veterinary directory, and animal welfare platform.

- **Stack**: Next.js 15 (App Router, `src/`), React 18, TypeScript (strict), Tailwind CSS, Framer Motion, `@ducanh2912/next-pwa`.
- **Active Backend**: **Firebase** (`src/utils/firebase.ts` — Auth, Firestore, Storage, Remote Config, Analytics) + Web3Forms (`src/lib/web3forms.ts`) + reCAPTCHA.
- **Legacy Caveat**: Root `supabase_schema.sql`, `supabase_updates.sql`, `seed.sql`, and `.env.local.example` are **unused legacy Supabase remnants** (`/auth/callback` is an Edge redirect in `next.config.mjs`). Never query or re-enable Supabase.

## Commands

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js dev server (PWA disabled in dev) |
| `npm run typecheck` | Run `tsc --noEmit` (zero errors required) |
| `npm run build` | Production Next.js + PWA service worker build (`public/sw.js`) |
| `npm run check:context` | Verify 5-layer docs stay synced with routes, services, rules & vet IDs |
| `npm run verify` | Run `check:context` + `typecheck` + `build` |
| `npm run setup:hooks` | Enable repo `.githooks/pre-commit` anti-drift check |

## Non-Negotiable Invariants

1. **Input Safety**: Validate and sanitize all user writes via `src/lib/validation.ts` (`sanitizeInput` strips HTML/control chars without entity-encoding `'`, `"`, `/`, `&`; `isSafeUrl` permits `http:`/`https:` only) and `src/lib/rate-limit.ts`.
2. **Security Rules & Admin**: `firestore.rules` and `storage.rules` are default-deny. Admin privilege requires `role === 'admin'` or email `catwaala@gmail.com` / `admin@catwaala.com` (mirrored in `src/app/admin/layout.tsx`).
3. **CSP & Image Hosts**: Static CSP, security headers, and static redirects live in `next.config.mjs` (0-CPU Edge CDN; never re-introduce global `middleware.ts`). Any new external domain MUST be added to `next.config.mjs` CSP and (for `next/image`) `remotePatterns`.
4. **120Hz+ Compositor Performance**: Use `ease-fluid` (`tailwind.config.ts`), `backdrop-blur-md backdrop-saturate-150`, and compositor-only (`transform`, `opacity`) transitions. Never put `transition-all` on Framer Motion nodes or `layout` on large grids (`src/components/vet/VetFinder.tsx`).
5. **Dual-Theme Branding**: Always render both `public/assets/catwaala-watermark-dark.png` (`dark:hidden`) and `public/assets/catwaala-watermark-light.png` (`hidden dark:block`) so the watermark is crisp in Light and Dark mode.
6. **Git Discipline**: Use `[T3: short description]` commit messages, never force push, and always report exact commit/push status.

## Progressive-Disclosure Routing Table

Load deeper layers **only** for the subsystem you are touching:

| Task Scope | Load First (Layer 2 / 4) | Deep Spec (Layer 3) |
| :--- | :--- | :--- |
| App Router pages, layouts, Edge headers/redirects, admin guard | `src/app/AGENTS.md` | `docs/context/architecture.md` |
| UI components, 120Hz motion, themes, brand logos, i18n | `src/components/AGENTS.md` | `docs/context/ui-and-performance.md` |
| Firebase services, validation, rate limits, security rules | `src/services/AGENTS.md` | `docs/context/firebase-and-security.md` |
| Veterinary directory (`64` districts, `VetService`, helpline `16358`) | `.agents/skills/update-vet-directory/SKILL.md` | `docs/context/vet-directory.md` |
| Adding a new page, route, or feature module | `.agents/skills/add-feature-route/SKILL.md` | `docs/context/architecture.md` |
| Pre-commit verification, build, and git push | `.agents/skills/release-and-verify/SKILL.md` | — |

## Anti-Drift Rule

If you add, rename, or remove any route (`src/app/`), service (`src/services/`), Firestore collection (`firestore.rules`), or vet clinic (`src/data/vets.ts`), update the corresponding Layer 2/3 file and run `npm run check:context` before committing.
