# SECURITY & DATA PROTECTION DOCUMENTATION

## 1. Core Threat Model (Children's & Family PII)
This system stores minors' personal records (DOB, Aadhar masked, medical notes, attendance, grades) and family financial records. Security controls are enforced across edge, API, and PostgreSQL layers.

## 2. Implemented Controls
1. **Authentication & Session Integrity:**
   - HTTP-only, `SameSite=Lax`, `Secure` (prod) HMAC-signed / Supabase SSR session cookies with explicit expiration.
   - Password hashing via Supabase Auth (`bcrypt`/`argon2`) and scrypt/HMAC verification in local mode; no plaintext credentials stored or logged.
   - OTP verification support with strict per-identifier rate limiting.
2. **Defense-in-Depth Authorization:**
   - API routes validate session + permission (`requirePermission()`) + campus scope (`canAccessCampus()`) + record ownership (`parent_students`, `teacher_subject_allocations`, `leads.assigned_to`).
   - PostgreSQL Row Level Security (`supabase/migrations/0002_rls_policies.sql`) enforces identical isolation at the DB engine level.
3. **Input Validation & Injection Prevention:**
   - All API request bodies and query params are validated via strict `Zod` schemas.
   - Parameterized queries only (no dynamic SQL string concatenation); HTML sanitization on rich CMS fields.
4. **Rate Limiting & Abuse Protection:**
   - Sliding-window rate limiter on `/api/public/enquiries`, `/api/public/visits`, `/api/auth/login`, and `/api/auth/otp/*`.
5. **DPDP Act 2023 (India) Compliance:**
   - Explicit parental privacy consent checkbox and timestamp stored on every enquiry, visit booking, and parent account.
   - Data minimization: Aadhar numbers stored masked (`XXXX-XXXX-1234`), medical notes restricted to authorized school/medical roles only (`students.medical.read`).
6. **PWA Cache Safety:**
   - `public/sw.js` explicitly excludes `/api/*`, `/admin/*`, `/crm/*`, `/parent/*`, `/teacher/*`, `/finance/*`, `/manager/*`, and `/student/*` from Service Worker caching so PII/authenticated responses are never cached on shared devices.
7. **Security Headers & Audit Logs:**
   - `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
   - All sensitive mutations and CSV exports are recorded in `audit_logs`.
