# Bangladesh 64-District Veterinary Directory (Layer 3)

> Entry router: [../../AGENTS.md](../../AGENTS.md) | Update playbook: [../../.agents/skills/update-vet-directory/SKILL.md](../../.agents/skills/update-vet-directory/SKILL.md)

## 1. Data Model & Coverage (`src/data/vets.ts`)

- `MOCK_VET_CLINICS` contains **97 verified clinics** covering all **8 divisions** (`BANGLADESH_DIVISIONS`) and all **64 districts** of Bangladesh.
- Schema fields:
  - `id: number` — **Strictly unique** across the array (verified by `scripts/check-context.mjs`).
  - `name`, `address`, `phone`, `mapUrl`, `hours`, `district`, `rating`, `reviewCount`, `services`.
  - Metadata fields:
    - `division?: 'Dhaka' | 'Chattogram' | 'Rajshahi' | 'Khulna' | 'Barishal' | 'Sylhet' | 'Rangpur' | 'Mymensingh'`
    - `type?: 'Private' | 'Government' | 'University' | 'NGO'`
    - `emergency24h?: boolean`
- **Phone Formatting Standard**: Always use verified `+880...` dialable numbers or the official Department of Livestock Services (DLS) toll-free national helpline **`16358`**. Sequential/fake placeholder numbers (e.g. `123456`, `01711-000000`, `"Available upon booking"`) are strictly forbidden.
- **Included Teaching & Key Centers**: CVASU Teaching & Training Pet Hospital (Purbachal/Dhaka), SAU Veterinary Teaching Hospital (Agargaon, Dhaka), BAU Veterinary Teaching Hospital (Mymensingh), SAU Veterinary Teaching Hospital (Tilagor, Sylhet), PSTU (Babuganj, Barishal), HSTU (Dinajpur), Rajshahi University Vet Clinic, major Dhaka/regional Private clinics, Animal Welfare NGOs (Obhoyaronno, etc.), and all 64 District Government Veterinary Hospitals.

---

## 2. Smart Service Merging (`src/services/VetService.ts`)

`VetService.getAll()` and `VetService.getByDistrict(district)` never discard the verified 64-district catalog when Firestore contains partial entries:

1. Loads verified `MOCK_VET_CLINICS` and enriches metadata.
2. Fetches custom documents from Firestore `vets` collection.
3. Filters out invalid Firestore docs with placeholder phones (`"Available upon booking"`, `"01711-000000"`, `"123456"`, `"n/a"`).
4. Normalizes legacy district spellings (`Chittagong→Chattogram`, `Comilla→Cumilla`, `Barisal→Barishal`, `Bogra→Bogura`, `Jessore→Jashore`) and infers missing `division`, `type`, and `emergency24h`.
5. Deduplicates by normalized clinic name (`normalizeClinicName()`) and merges custom Firestore clinics with `MOCK_VET_CLINICS`.

---

## 3. UI & Discovery UX (`src/components/vet/VetFinder.tsx`, `VetCard.tsx`, `src/app/find-vet/page.tsx`)

- **Division Navigation**: Horizontal scrollable tabs (`All Bangladesh` + 8 divisions with live counts) dynamically scope the district `<select>` dropdown.
- **Quick-Filter Segmented Toggles**: `All Clinics`, `24/7 Emergency`, `Private Clinics`, `University & NGO`, `Govt Hospitals`, paired with popular service chips (`Vaccination`, `Surgery`, `Spay/Neuter`, `Diagnostics`, `Deworming`, `General Checkup`).
- **Smart Sorting (`getClinicSortScore`)**: Orders results so `24/7 Emergency`, `University`, and top-rated `Private`/`NGO` clinics appear before District Government hospitals.
- **National Helpline Bar**: Prominent, subtle DLS **`16358`** call-to-action banner (`tel:16358`) + quick `24/7 Emergency` filter shortcut.
- **Equal-Height Cards (`src/components/vet/VetCard.tsx`)**: Color-coded category badge (`Private Clinic`, `University Hospital`, `Animal Welfare NGO`, `Govt Hospital`), `24/7 Emergency` pulse indicator, `"16358 (National Vet Helpline)"` formatting, one-tap **Copy** button with `sonner` toast confirmation, `Call Now`, optional `Website`, and Google Maps `Directions`.
