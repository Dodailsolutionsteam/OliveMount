# PROJECT ARCHITECTURE — OLIVEMOUNT GLOBAL SCHOOL ECOSYSTEM

## 1. Architectural Overview
The Olivemount Global School Digital Ecosystem is a unified, multi-campus Next.js (App Router) + Supabase (PostgreSQL, Auth, Storage, RLS) platform serving:
1. **Public Institutional Website & Dynamic CMS** (SSR/ISR, SEO/AEO/GEO optimized)
2. **Admissions CRM & Campus Visit Engine** (16-stage Kanban pipeline, dedup, follow-ups, slot booking)
3. **Role-Specific Portals** (Parent, Student, Teacher, Sales Executive, Counsellor, Admissions Manager, Manager, Principal, School Admin, Accountant, Content Editor, HR Manager, Super Admin)
4. **School ERP & Finance Core** (Students, Attendance, Timetable, Homework, Exams/Marks, Fees, Invoices, Receipts)
5. **Automation, Content Migration & Sync Engine, and PWA**

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER (Next.js 15 + PWA)                   │
│  Public Web (SSR/ISR)  │  CRM & Visit Booking  │  Role Portals (Auth)     │
│  Tailwind + Shadcn UI  │  Framer Motion        │  Service Worker (Safe)   │
└──────────────┬─────────────────────────┬──────────────────┬───────────────┘
               │                         │                  │
┌──────────────▼─────────────────────────▼──────────────────▼───────────────┐
│                   NEXT.JS ROUTE HANDLERS & SERVER ACTIONS                 │
│  Zod Validation │ RBAC Guard + Campus Scope │ Rate Limiter │ Audit Logger │
│  /api/public/*  │ /api/crm/*                │ /api/erp/*   │ /api/cms/*   │
│  /api/visits/*  │ /api/finance/*            │ /api/sync/*  │ /api/push/*  │
└──────────────┬─────────────────────────┬──────────────────┬───────────────┘
               │                         │                  │
┌──────────────▼─────────────────────────▼──────────────────▼───────────────┐
│                        SUPABASE PLATFORM (PostgreSQL)                     │
│  Supabase Auth (JWT + OTP) │ Row Level Security (RLS) │ Supabase Storage  │
│  Normalized 55+ Table Schema (Campuses, CRM, Academics, Finance, CMS)     │
└──────────────┬─────────────────────────┬──────────────────┬───────────────┘
               │                         │                  │
┌──────────────▼─────────────────────────▼──────────────────▼───────────────┐
│                      MODULAR INTEGRATION ADAPTERS                         │
│  WhatsApp Business API │ SMTP/Resend Email │ SMS/OTP │ Payment Gateway    │
│  GA4 / GTM / Meta Pixel │ Google Maps      │ Web Push (VAPID)             │
└───────────────────────────────────────────────────────────────────────────┘
```

## 2. Dual-Layer Runtime Resilience
- **Production Mode (Supabase Connected):** Uses `@supabase/ssr` & `@supabase/supabase-js` with PostgreSQL RLS, Supabase Auth sessions, and Supabase Storage buckets (`school-media`, `school-documents`, `student-private-docs`).
- **Local Verification / Sandbox Mode:** When `SUPABASE_SERVICE_ROLE_KEY` or remote Supabase is not yet provisioned in local dev, a typed repository abstraction backed by a deterministic SQL/JSON persistent store (`src/lib/db/store.ts` or Supabase client) guarantees every API, RBAC check, CRM pipeline move, visit double-booking guard, fee payment, and portal query works end-to-end without fake hardcoded UI numbers. Once Supabase env vars are provided, `supabase/migrations/0001_initial_schema.sql` and `0002_rls_policies.sql` apply directly to PostgreSQL.

## 3. Directory Structure
```
src/
├── app/
│   ├── (public)/          # Public website pages (SSR + JSON-LD + Breadcrumbs)
│   ├── (auth)/            # /login, /register, /forgot-password, /otp-verify
│   ├── (portals)/         # Authenticated workspace shells
│   │   ├── admin/         # Super Admin, School Admin, Global Settings, CMS, Migration
│   │   ├── crm/           # Admissions CRM Kanban, Leads, Follow-ups, Visits, Analytics
│   │   ├── manager/       # Manager & Principal Oversight
│   │   ├── parent/        # Parent Portal (multi-child, fees, attendance, requests)
│   │   ├── teacher/       # Teacher Portal (attendance, homework, marks, comms)
│   │   ├── student/       # Student Portal (timetable, homework, results)
│   │   └── finance/       # Accountant Fees, Invoices, Receipts, Concessions
│   ├── api/               # Versioned/modular REST endpoints
│   ├── sitemap.ts         # Dynamic XML sitemap
│   ├── robots.ts          # Robots policy
│   └── manifest.ts        # Web App Manifest
├── components/
│   ├── ui/                # Shadcn UI primitives
│   ├── public/            # Public header, footer, hero, 5Cs, enquiry widgets
│   ├── portal/            # Enterprise shell, sidebar, bottom nav, data tables
│   ├── crm/               # Kanban board, lead drawer, visit scheduler
│   └── seo/               # JsonLd, Breadcrumbs, Meta helpers
├── lib/
│   ├── auth/              # Session, RBAC permission matrix, campus guards
│   ├── db/                # Supabase clients + repository services
│   ├── integrations/      # Modular WhatsApp, Email, SMS, Payment, Push adapters
│   ├── migration/         # Live website crawler, diff detector, asset optimizer
│   └── validators/        # Zod schemas for every form and API payload
├── public/
│   ├── media/migrated/    # 655 images & 40 PDFs migrated from live Olivemount sites
│   ├── icons/             # PWA icons (192x192, 512x512, maskable)
│   └── sw.js              # Safe Service Worker (never caches PII/auth APIs)
└── supabase/
    ├── migrations/        # Idempotent PostgreSQL DDL + Indexes + RLS + Triggers
    └── seed.sql           # Roles, permissions, campuses, grades, CMS & test records
```
