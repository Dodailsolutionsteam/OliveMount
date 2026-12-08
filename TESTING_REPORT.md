# TESTING & QA VERIFICATION REPORT — OLIVEMOUNT GLOBAL SCHOOL

**Test Date:** 2026-12-08  
**Environment:** Windows, Node.js `v22.13.1`, Next.js `15.5.29`, Vitest `2.1.9`, TypeScript `5.7.2`

---

## 1. Automated Verification Summary

| Check | Command | Result | Scope |
|---|---|---|---|
| **TypeScript Static Check** | `npx tsc --noEmit` | **PASS (0 errors)** | All `src/` & `tests/` files |
| **Automated Integration & Security Suite** | `npm test` (`vitest run`) | **PASS (10 / 10 tests)** | Auth, RBAC, Lead Dedup, Conversion, Visit Double-Booking, Parent Isolation, Teacher Scoping, Fee Payments |
| **Production Build & Route Trace** | `npm run build` (`next build`) | **PASS (Exit code 0)** | All 25 static/dynamic pages, 20 API routes, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` |
| **Live HTTP End-to-End Regression** | `node scripts/qa-regression.mjs` | **PASS (10 / 10 live checks)** | Live Next.js server: all 24 public/login pages, SEO/PWA assets, 301 redirects, enquiry dedup, 409 visit lock, 401/403 RBAC, Parent/Teacher isolation, fee payments & CMS sync |

---

## 2. Test Cases Verified (`tests/ecosystem.test.ts`)

1. **Password Hashing & Verification:** `scrypt` hashing and timing-safe verification pass for valid credentials and reject invalid passwords.
2. **Session Token Integrity:** HMAC-SHA256 signed cookies verify valid payloads and reject tampered tokens.
3. **13-Role RBAC & Portal Routing:** Verified `defaultPortalForRoles`, `hasPermission`, and `canAccessCampus` across Parent, Sales Executive, Admissions Manager, and Super Admin.
4. **Sales Executive Lead Isolation:** Confirmed `getLeadsForUser` restricts Sales Executives to `assignedTo === user.id`, while Admissions Managers see all campus leads.
5. **Admission Lead Creation & Duplicate Detection:** Confirmed `createEnquiryLead` scores leads, dispatches Email/WhatsApp logs, and merges repeat enquiries matching phone+student without creating duplicate records.
6. **Admission Conversion:** Verified transition to `admission_confirmed` provisions the student record in the central registry.
7. **Campus Visit Double-Booking Prevention:** Confirmed `bookCampusVisit` books available slots and returns `{ ok: false }` conflict on duplicate campus/date/slot/counsellor requests.
8. **Parent Portal Child Isolation:** Confirmed Parent `usr-parent-1` accesses only `stu-101` & `stu-102`, cannot see `stu-103`, and is blocked (`ok: false`) from paying `inv-1003` belonging to another family.
9. **Teacher Class Scoping & Medical Note Redaction:** Confirmed Teacher `usr-teacher-1` accesses only assigned sections and `medicalNotesRestricted` is stripped from teacher responses.
10. **Fee Payment & Receipt Generation:** Confirmed `recordInvoicePayment` generates sequential `RCPT-OMG-2026-*` receipts, updates invoice status to `paid`, and rejects overpayments.

---

## 3. Acceptance Checklist Status

- [x] Migrated content & 695 verified assets (655 images + 40 PDFs) from 3 active Olivemount domains (`olivemount.dodail.com` excluded per user instruction).
- [x] WebP & AVIF optimized derivatives generated (`scripts/optimize-media.mjs`) while preserving originals.
- [x] PostgreSQL migrations (`0001_initial_schema.sql`, `0002_rls_policies.sql`) and `seed.sql` ready for Supabase deployment.
- [x] PWA `manifest.webmanifest`, app icons, offline fallback (`/offline`), and privacy-safe Service Worker (`public/sw.js`).
- [x] Legacy 301 redirects configured in `next.config.ts`.
