# DEPLOYMENT GUIDE — OLIVEMOUNT GLOBAL SCHOOL

## 1. Prerequisites
- Node.js 22+
- Supabase Project (PostgreSQL 15+, Auth, Storage)
- Hosting: Vercel, Cloudflare, or Docker/Node self-hosted behind HTTPS

## 2. Database Setup (Supabase)
1. Create a new Supabase project in the `ap-south-1` (Mumbai) region for low latency in Hyderabad and India data residency.
2. Run migrations in order via Supabase SQL Editor or CLI (`supabase db push`):
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_policies.sql`
   - `supabase/seed.sql`
3. Create Storage buckets in Supabase Storage:
   - `school-media` (public read, admin/editor write)
   - `school-documents` (public read for mandatory disclosures, admin write)
   - `student-private-docs` (**private**, signed URLs only via RBAC)

## 3. Application Build & Verification
```bash
npm install
npx tsc --noEmit
npm test
npm run build
npm run start
```

## 4. Production Checklist
- Set all variables in `ENVIRONMENT_VARIABLES.md` (especially a strong `AUTH_SESSION_SECRET`).
- Configure automated daily PostgreSQL backups & Point-in-Time Recovery (PITR) in Supabase.
- Verify `/sitemap.xml`, `/robots.txt`, and `/manifest.webmanifest` over HTTPS.
- Register `https://www.olivemountglobalschool.com` in Google Search Console and verify JSON-LD schemas.
- Configure DNS 301 consolidation for `olivemountschool.com` and `olivemountschool.in` if consolidating domains.
