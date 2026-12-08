# OLIVEMOUNT GLOBAL SCHOOL — MEMORY SHEET

This log records architectural decisions, verified facts from existing school websites, discrepancies found, and ongoing development changes.

---

## 2026-12-08 — Project Initialization & Initial Probe
- **Workspace:** `d:\projects\olivemount` (initially empty).
- **Environment:** Windows, Node.js `v22.13.1`, npm `11.4.2`, Git `2.50.1`.
- **Target Websites Initial HTTP Check:**
  - `https://www.olivemountglobalschool.com/` -> HTTP 200
  - `https://olivemountschool.com/` -> HTTP 200
  - `https://olivemountschool.in/` -> HTTP 200
  - `https://olivemount.dodail.com/` -> Excluded from crawl per user instruction ("Avoid Dodail site").
- **Phase 1 Crawl & Migration Results (2026-12-08):**
  - `olivemountglobalschool.com`: 120 pages (116 OK), 311/324 assets downloaded (287 images, 24 PDFs; 13 broken 404s).
  - `olivemountschool.com`: 120 pages (120 OK, 31 sitemap URLs), 355/358 assets downloaded.
  - `olivemountschool.in`: 3 pages (3 OK), 29/29 assets downloaded (13 images, 16 PDFs).
  - Total migrated locally: 655 images + 40 official PDFs in `public/media/migrated/`.
  - Major discrepancies documented in `CONTENT_MIGRATION_REPORT.md`: Principal name (`Padayatty Vareed Joy` vs `Uma Rajendran` vs `Mrs. Mamidi John Tanuja`), Street No. (`15` vs `1`), Phone (`7998877669` / `040-29701555` vs `+91 97778 57778` / `04029887778`), School Name (`OLIVEMOUNT GLOBAL SCHOOL` vs `OLIVEMOUNT SCHOOL`), and erroneous template strings (`Gachibowli`, `Rosemount`, `Oliver Beddows`, `Bangla`, `200,000+ students`, `localhost/srividya`).
  - Canonical baseline for new build: Use `Olivemount Global School` (CBSE Affiliation `3630314`, School Code `57838`, Nalanda Nagar, Attapur, Hyderabad 500048) with verified SARAS/Mandatory Disclosure records and multi-campus support, while surfacing unresolved discrepancies in the CMS Discrepancy Queue for management sign-off.
- **Phases 2–8 Implementation & Verification (2026-12-08):**
  - Completed all 14 architecture/design/migration/testing markdown deliverables.
  - Built Next.js 15 App Router full-stack platform with 20+ public routes, 6 role-based portals (`/crm`, `/parent`, `/teacher`, `/student`, `/manager`, `/finance`, `/admin`), 16-stage Kanban CRM, anti-double-booking campus visit scheduler, and Supabase PostgreSQL schema + RLS policies (`supabase/migrations/`).
  - Removed build-time Google Font network fetch in `src/app/layout.tsx` so offline/sandboxed `next build` passes deterministically.
  - Verified `npx tsc --noEmit` (0 errors), `npm test` (10/10 Vitest tests passing), and `npm run build` (exit code 0).
- **Decisions Made:**
  1. Store all crawled raw reports in `migration/` and downloaded assets in `public/media/migrated/` organized by source domain and media type, preserving original binaries while also supporting optimized WebP/AVIF generation.
  2. Never invent school details (fees, phone numbers, addresses, faculty names, affiliation codes, etc.). All facts must come directly from crawled websites or be flagged in the discrepancy report.
