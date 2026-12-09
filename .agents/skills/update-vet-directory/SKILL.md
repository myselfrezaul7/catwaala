---
name: update-vet-directory
description: Workflow for adding, verifying, or editing veterinary clinics in Catwaala's 64-district Bangladesh directory (`src/data/vets.ts`, `src/services/VetService.ts`).
---

# Update Veterinary Directory Playbook

Read `docs/context/vet-directory.md` before modifying clinic records.

## 1. Data Integrity Checklist (`src/data/vets.ts`)
- Assign a **strictly unique** numeric `id` (never reuse existing IDs; `npm run check:context` rejects duplicates).
- Set accurate metadata:
  - `division`: one of `'Dhaka' | 'Chattogram' | 'Rajshahi' | 'Khulna' | 'Barishal' | 'Sylhet' | 'Rangpur' | 'Mymensingh'`
  - `type`: one of `'Private' | 'Government' | 'University' | 'NGO'`
  - `emergency24h`: `true` only for verified 24/7 clinics/hospitals.
- **Phone Rule**: Use verified dialable Bangladesh phone numbers (`+880...`) or the official Department of Livestock Services (DLS) national helpline `16358`. Never insert sequential placeholders (`123456`, `01711-000000`, `"Available upon booking"`).
- Verify `mapUrl` uses a valid `https://` Google Maps URL (`isSafeUrl` in `src/lib/validation.ts`).
- Preserve complete **64-district** coverage across all 8 divisions.

## 2. Service & UI Guardrails
- Keep smart-merge and deduplication logic intact in `src/services/VetService.ts`.
- In `src/components/vet/VetFinder.tsx`, **never** add Framer Motion `layout` to the clinic grid container (layout thrashing on 97+ cards hurts 120Hz frame pacing).
- In `src/components/vet/VetCard.tsx`, preserve equal-height alignment (`h-full flex flex-col justify-between`), category badges, and one-tap copy + `16358` label handling.

## 3. Verify
- Run `npm run check:context` and `npm run typecheck` (or `npm run verify` for full build).
