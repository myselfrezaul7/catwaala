---
name: add-feature-route
description: Checklist for adding a new App Router page, Firebase service, or feature module in Catwaala without breaking security, CSP, 120Hz performance, or AI context freshness.
---

# Add Feature or Route Playbook

Read `src/app/AGENTS.md` and `docs/context/architecture.md` first.

## 1. Route & Metadata (`src/app/`)
- Create `src/app/<route>/page.tsx` with Next.js `Metadata` (`title`, `description`).
- Add navigation link in `src/components/layout/Header.tsx` (`navLinks` / `SEARCH_ROUTES`) and `src/components/layout/Footer.tsx` if user-facing.
- For admin routes under `src/app/admin/`, rely on `src/app/admin/layout.tsx` and log mutations via `AuditService.logAdminAction()` (`src/services/AuditService.ts`).

## 2. Service, Validation & Security Rules
- Add any new data client in `src/services/<Name>Service.ts` using Firebase (`src/utils/firebase.ts`).
- Define Zod schemas in `src/lib/validation.ts`, call `sanitizeInput()` on strings, validate external URLs with `isSafeUrl()` / `SafeOptionalUrlSchema`, and guard submissions with `src/lib/rate-limit.ts`.
- If adding a Firestore collection or Storage prefix, update `firestore.rules` / `storage.rules` explicitly (default-deny applies).
- If calling or embedding a new external host, add it to `next.config.mjs` CSP (`async headers()`) and `images.remotePatterns` (avoid introducing global `middleware.ts` unless server request mutation is truly required).

## 3. UI, i18n & 120Hz Compositor Compliance
- Keep bottom mobile padding (`pb-24 md:pb-0` already in `src/app/layout.tsx`), use `ease-fluid`, and avoid combining CSS `transition-all` with Framer Motion `whileHover`.
- Add translations in `src/i18n/translations.ts` for both `en` and `bn` if modifying shared shell UI.

## 4. Keep Context Fresh & Verify
- Document the new route/service/collection in `src/app/AGENTS.md`, `src/services/AGENTS.md`, `docs/context/architecture.md`, and `docs/context/firebase-and-security.md`.
- Run `npm run verify` (`check:context` + `typecheck` + `build`).
