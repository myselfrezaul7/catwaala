# Services & Data Layer Context (`src/services/`)

> Parent router: `AGENTS.md` | Deep specs: `docs/context/firebase-and-security.md`, `docs/context/vet-directory.md`

## Service Inventory (`src/services/`)

- `AdoptionService.ts` — writes/reads `adoptions` collection (rate-limited 5/10min; preserves `dogName` compatibility field).
- `AuditService.ts` — fail-safe admin action logging to `admin_audit_logs` via `serverTimestamp()`.
- `CatService.ts` — queries `cats` (`status == "Available"`); `getById` falls back to `src/data/cats.ts` so seed cats never 404.
- `MemorialService.ts` — manages `memorials` + `memorial-images/` storage; creates with `status: "Pending"`, public `getAll` returns Approved/legacy docs.
- `ProfileService.ts` — reads/updates `users/{uid}` + `avatars/{uid}/` storage; strips `role`, `points`, `created_at` before writes.
- `RemoteConfigService.ts` — reads Firebase Remote Config (`maintenance_mode`, `hero_announcement_enabled`, `hero_announcement_text`, `donations_enabled`).
- `ReportService.ts` — manages `reports` + `report-images/` storage (rate-limited 3/10min; creates with `status: "Open"`).
- `VetService.ts` — merges Firestore `vets` with verified 64-district `MOCK_VET_CLINICS` (`src/data/vets.ts`), deduplicates by normalized name, filters placeholder phones.
- `VolunteerService.ts` — manages `volunteers` applications (rate-limited 5/10min; creates with `status: "Pending"`).
- `server-data.ts` — exports shared domain types (`Profile`, `Cat`, `Memorial`, `Report`, `Vet`).

## Mandatory Write Invariants

1. Sanitize every user string with `sanitizeInput()` and validate payloads with Zod schemas in `src/lib/validation.ts` (`SafeOptionalUrlSchema` / `isSafeUrl`).
2. Enforce client rate-limiting via `src/lib/rate-limit.ts` on public submissions and map errors via `src/lib/errors.ts` / `src/utils/friendlyErrors.ts`.
3. Validate image uploads client-side (MIME `image/*`, allowed extensions, max 5MB) matching `storage.rules`.
