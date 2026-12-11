# Firebase, Security Rules & Input Safety (Layer 3)

> Entry router: [../../AGENTS.md](../../AGENTS.md) | Service layer guide: [../../src/services/AGENTS.md](../../src/services/AGENTS.md)

## 1. Firebase Initialization & Auth (`src/utils/firebase.ts`, `src/contexts/AuthContext.tsx`)

- `src/utils/firebase.ts` initializes `app`, `auth`, `db`, and `storage`, plus client-only `analytics` and `remoteConfig` (`minimumFetchIntervalMillis = 3600000`).
- **Google Sign-In**: Calls `signInWithPopup(auth, provider)` with `prompt: 'select_account'`. On `auth/popup-blocked`, automatically falls back to `signInWithRedirect`, handled on mount by `getRedirectResult(auth)`.
- **Email Sign-In**: Guarded by `rateLimiter` (`5` failures within `5` min triggers a `60s` lockout in `src/lib/rate-limit.ts`).
- **Profile Provisioning**: First sign-in creates `users/{uid}` with `role: 'user'`, `points: 0`, and `created_at`.

### Admin Privilege Model

- **Firestore & Storage Rules** (`firestore.rules`, `storage.rules`): `isAdmin()` checks `request.auth.token.role == 'admin'` OR `request.auth.token.email in ['catwaala@gmail.com', 'admin@catwaala.com']`.
- **Client UI Guard** (`src/app/admin/layout.tsx`, `src/components/layout/Header.tsx`): Grants admin navigation/routes when `userData?.role === "admin" || user.email === "catwaala@gmail.com"`.

---

## 2. Firestore Collections Contract (`firestore.rules`)

All rules enforce explicit field allow-lists (`hasOnlyAllowedFields`) and default-deny on unmatched paths:

| Collection | Read | Create | Update / Delete | Schema & Security Notes |
| :--- | :--- | :--- | :--- | :--- |
| `users/{userId}` | Owner or Admin | Owner (`isValidProfile()`) | Owner (`isValidProfileUpdate()`) / Admin delete | Role fixed to `'user'` on create; `role`, `points`, `created_at` immutable by non-admins; PII protected |
| `cats/{catId}` | Public | Admin | Admin | Listed on `/adopt` (`status == "Available"`) |
| `dogs/{dogId}` | Public | Admin | Admin | Sister-project Kuttawaala compatibility collection |
| `memorials/{memorialId}` | Public | Anyone (`isValidMemorial()`) | Admin | Status forced to `'Pending'` on create; public list filters Approved/legacy |
| `reports/{reportId}` | Public | Anyone (`isValidReport()`) | Admin | `type` in `['Lost', 'Found', 'Injured']`, status forced to `'Open'` |
| `volunteers/{volunteerId}` | Admin | Anyone | Admin | Managed via `VolunteerService.ts` |
| `adoptions/{adoptionId}` | Admin or owner (`resource.data.userId == auth.uid`) | Anyone | Admin | Managed via `AdoptionService.ts` |
| `donations/{donationId}` | Admin | Anyone | Admin | Logged in admin donations view |
| `notifications/{notificationId}` | Public | Admin | Admin | Managed via `/admin/notifications` |
| `vets/{vetId}` | Public | Admin | Admin | Custom vet overrides merged by `VetService.ts` |
| `site_config/{docId}` | Public | Admin | Admin | Homepage stats (`site_config/homepage`: `catsTnr`, `adoptions`, `volunteers`) |
| `admin_audit_logs/{logId}` | Admin | Admin | Admin | Written by `AuditService.logAdminAction()` |
| `audit_logs/{logId}` | Admin | Admin | Admin | Secondary audit log rule in `firestore.rules` |

---

## 3. Firebase Storage Rules (`storage.rules`)

All upload paths enforce `isImage()` (`image/*`) and `isUnderSizeLimit(5)` (5 MB max), with default-deny fallback:

- `avatars/{userId}/{fileName}`: Public read; authenticated owner write; owner or admin delete.
- `memorial-images/{fileName}` & `report-images/{fileName}`: Public read; authenticated write; admin or `resource.metadata.userId == auth.uid` delete.
- `cat-images/{fileName}`, `dog-images/{fileName}`, `vet-images/{fileName}`: Public read; admin-only write/delete.

---

## 4. Validation, Sanitization & CSP (`src/lib/validation.ts`, `next.config.mjs`)

- **`sanitizeInput(input)`**: Strips HTML tags (`<[^>]*>?`) and non-printable control chars while preserving `'`, `"`, `/`, and `&` so React JSX does not display double-escaped entities (`&#039;`).
- **`isSafeUrl(url)` & `SafeUrlSchema`**: Decodes URI, blocks `javascript:`, `data:`, `vbscript:` (including entity-obfuscated `&colon;`), and accepts **only** `http:` and `https:` URLs (max 500 chars).
- **Zod Schemas**: `ReportSchema`, `MemorialSchema`, `ProfileUpdateSchema`, `AdoptionApplicationSchema`, `VolunteerApplicationSchema`.
- **Edge Security Headers (`next.config.mjs`)**: Serves static `Content-Security-Policy` + `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (`camera=(self), microphone=(), geolocation=(self)`), and HSTS directly via Vercel Edge CDN (`async headers()`). Any newly integrated third-party API, CDN, OAuth frame, or map/image host **must** be added both in `next.config.mjs` CSP and (for `next/image`) `images.remotePatterns`.
