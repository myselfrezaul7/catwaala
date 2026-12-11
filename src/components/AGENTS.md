# Components Context (`src/components/`)

> Parent router: `AGENTS.md` | Deep spec: `docs/context/ui-and-performance.md`

## Folder Map

- `ui/`: Radix/shadcn primitives (`button`, `dialog`, `accordion`, `tabs`, `input`, `textarea`, `label`, `checkbox`, `skeleton`, `AnimatedCounter`) — keep public props backward-compatible.
- `layout/`: `Header.tsx`, `Footer.tsx`, `MobileBottomNav.tsx`, `PageTransition.tsx`, `PetBhaiBanner.tsx`, `PWAInstallPrompt.tsx`.
- `home/`: `Hero.tsx`, `SuccessStories.tsx`, `PromoPetBhai.tsx`, `HomepageStats.tsx`.
- `shared/`: `PetCard.tsx`, `EmergencyFAB.tsx`, `LocationPicker.tsx`, `ShareModal.tsx`, `SkeletonCard.tsx`, `DataErrorState.tsx`.
- Domain folders: `3d/`, `admin/`, `adopt/`, `dashboard/`, `donate/`, `memorial/`, `report/`, `resources/`, `theme/`, `vet/`, `volunteer/`.

## 120Hz+ & Compositor Rules

- Use `ease-fluid` (`cubic-bezier(0.16, 1, 0.3, 1)` from `tailwind.config.ts`) and composite-only properties (`transform`, `opacity`).
- **Never** combine CSS `transition-all` with Framer Motion `whileHover`/`whileTap` (use `transition-[box-shadow,border-color]` or `transition-transform`).
- **Never** add Framer Motion `layout` to large lists/grids (e.g., `src/components/vet/VetFinder.tsx` renders 97 cards).
- Use `backdrop-blur-md backdrop-saturate-150` and GPU-promoted fixed layers (`translate3d(0,0,0)`).
- Ref-guard scroll listeners (`prevScrolledRef`, `prevNavVisibleRef` in `src/components/layout/Header.tsx`) so state flips only on threshold crossings.

## Brand & UX Rules

- **Dual-theme watermark logo**: render `public/assets/catwaala-watermark-dark.png` (`dark:hidden`) + `public/assets/catwaala-watermark-light.png` (`hidden dark:block`).
- `PWAInstallPrompt.tsx` and `PetBhaiBanner.tsx` must stay restricted to `/` (homepage only).
- Mobile bottom bar (`MobileBottomNav.tsx`) floats at `bottom-4`; keep bottom clearance (`pb-24 md:pb-0`) in pages/modals.
