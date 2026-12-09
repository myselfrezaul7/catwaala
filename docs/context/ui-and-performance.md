# UI Design System, Brand & 120Hz+ Performance (Layer 3)

> Entry router: [../../AGENTS.md](../../AGENTS.md) | Component map: [../../src/components/AGENTS.md](../../src/components/AGENTS.md)

## 1. Visual Tokens (`tailwind.config.ts`, `src/app/globals.css`)

- **Typography**: `IBM Plex Sans` (`--font-ibm-plex-sans`, weights 400/500/600/700, `display: "swap"`) configured in `src/app/layout.tsx` and mapped to `font-sans` & `font-heading`.
- **Themes**: Class-based dark mode (`darkMode: ["class"]`). Warm light background with rose primary (`--primary: 346 87% 60%`), amber/emerald/indigo semantic accents, and zinc dark mode (`dark:bg-zinc-950`).
- **Glass Surfaces**: `--glass-blur: 14px` paired with `saturate(1.6)` in `.glass-card` for crisp Apple-style frosted surfaces without GPU fill-rate exhaustion.

---

## 2. 120Hz+ / ProMotion Engineering Rules

Target frame budget: **8.33ms per frame** (120Hz+). Never violate these constraints:

1. **Compositor-Only Transitions**: Use Tailwind's `ease-fluid` (`cubic-bezier(0.16, 1, 0.3, 1)`) and target specific properties (`transition-[transform,opacity]`, `transition-[border-color,box-shadow]`, `transition-transform`). Never put `transition-all` on components driven by Framer Motion (`src/components/shared/PetCard.tsx`).
2. **Avoid Layout Thrashing**: Never attach Framer Motion's `layout` prop to large grids (`src/components/vet/VetFinder.tsx` renders 97 cards; `layout` triggers synchronous `getBoundingClientRect()` reflows per keystroke).
3. **Scroll Handler Guarding**: Fixed headers (`src/components/layout/Header.tsx`) track `prevScrolledRef` and `prevNavVisibleRef` inside `requestAnimationFrame` with `{ passive: true }` listeners so React state only updates when boolean thresholds flip.
4. **GPU Layer Promotion**: Fixed layers (`header`, `src/components/layout/MobileBottomNav.tsx`, `src/components/shared/EmergencyFAB.tsx`) and `@keyframes float` use `translate3d(0, ..., 0)`, `backface-visibility: hidden`, and `will-change: transform, opacity`.
5. **Tuned Spring & Inertia Physics**:
   - Mobile bottom tab indicator (`MobileBottomNav.tsx`): `{ type: "spring", stiffness: 450, damping: 35, mass: 0.5 }`.
   - Page switch fade (`src/components/layout/PageTransition.tsx`): `duration: 0.15` with `ease: [0.16, 1, 0.3, 1]` on the compositor layer.
   - Smooth anchor scrolling is scoped to `html:focus-within` inside `@media (prefers-reduced-motion: no-preference)` so native 120Hz trackpad/touch inertia stays unthrottled.

---

## 3. Dual-Theme Watermark Branding & PWA Rules

- **Header, Footer & Login Watermark**: Replace legacy letter icons with the authentic Bengali *"বিলাইওয়ালা"* watermark artwork rendered with theme switching:
  - Light mode (`dark:hidden`): `public/assets/catwaala-watermark-dark.png` (deep charcoal `#18181b`)
  - Dark mode (`hidden dark:block`): `public/assets/catwaala-watermark-light.png` (crisp white `#ffffff`)
- **App Icons & Manifest**:
  - `public/assets/catwaala-watermark-square-dark.png`, `public/assets/catwaala-watermark-square-light.png`, `public/logo.png`, `src/app/icon.png`, `src/app/icon.jpg`, `public/manifest.json`.
- **Home-Only Promos**: `src/components/layout/PWAInstallPrompt.tsx` and `src/components/layout/PetBhaiBanner.tsx` must check `pathname === "/"` so they appear exclusively on the homepage and never clutter subpages.
- **Mobile Layout Alignment**: Cards in responsive grids use `h-full flex flex-col justify-between` (e.g., `src/components/vet/VetCard.tsx`), and `<main>` applies `pb-24 md:pb-0` to clear the floating bottom navigation.
