# API DOCUMENTATION — OLIVEMOUNT GLOBAL SCHOOL

All endpoints return JSON `{ ok: boolean, data?: T, error?: string, meta?: object }`, validate payloads with Zod, enforce rate limiting on public endpoints, and verify RBAC + campus scope on protected endpoints.

## 1. Public Endpoints (`/api/public/*`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/public/site` | Global school settings, navigation menus, announcement bar, active campuses |
| `POST` | `/api/public/enquiries` | Create admission enquiry (rate-limited, DPDP consent required, duplicate check, auto-acknowledgement) |
| `GET` | `/api/public/visits/slots` | Query available campus visit slots for `?campusId=&date=` |
| `POST` | `/api/public/visits` | Book campus visit with atomic double-booking lock + confirmation notification |
| `POST` | `/api/public/contact` | Submit general contact/feedback inquiry |
| `POST` | `/api/public/careers` | Submit faculty/staff career application |
| `GET` | `/api/public/transfer-certificates` | Search verified Transfer Certificates by `?year=&grade=&q=` |

## 2. Authentication Endpoints (`/api/auth/*`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Email/phone + password login (sets secure HTTP-only session cookie) |
| `POST` | `/api/auth/otp/request` | Request SMS/Email OTP (rate-limited) |
| `POST` | `/api/auth/otp/verify` | Verify OTP & issue session |
| `POST` | `/api/auth/logout` | Clear session & log logout audit |
| `GET` | `/api/auth/me` | Current authenticated profile, roles, permissions, campus access |

## 3. Admissions CRM Endpoints (`/api/crm/*`)
| Method | Endpoint | Required Permission |
|---|---|---|
| `GET` | `/api/crm/leads` | `crm.leads.read_all` or `crm.leads.read_assigned` (filtered automatically) |
| `POST` | `/api/crm/leads` | `crm.leads.create` |
| `PATCH` | `/api/crm/leads/[id]` | Update stage, priority, assignment, lost reason (`crm.leads.update` / `crm.leads.assign`) |
| `POST` | `/api/crm/leads/[id]/activities` | Log call, WhatsApp, note, or schedule follow-up |
| `POST` | `/api/crm/leads/import` | Bulk CSV/JSON import with duplicate report (`crm.leads.create`) |
| `GET` | `/api/crm/leads/export` | Export filtered leads CSV (`crm.leads.export`, audited) |
| `GET` | `/api/crm/analytics` | Pipeline funnel, source attribution, executive conversion rates |
| `GET/PATCH` | `/api/crm/visits` | Counsellor/CRM visit calendar & visit completion feedback |
| `POST` | `/api/crm/applications/[id]/convert` | Convert approved application + paid fee into Student + Parent accounts |

## 4. Portals & ERP Endpoints (`/api/erp/*`)
| Method | Endpoint | Scope |
|---|---|---|
| `GET` | `/api/erp/parent/overview` | Own children's profiles, attendance, homework, marks, invoices, receipts, requests |
| `POST` | `/api/erp/parent/requests` | Submit leave request, teacher appointment, or support ticket (strict child ownership check) |
| `GET/POST` | `/api/erp/teacher/workspace` | Assigned classes, mark attendance, create homework, enter marks (teacher allocation check) |
| `GET/POST/PATCH` | `/api/erp/admin/academics` | Campuses, academic years, classes, sections, subjects, students, staff |
| `GET/POST` | `/api/erp/finance` | Fee structures, invoices, manual/gateway payments, receipts, financial summary |

## 5. CMS, Migration & System Endpoints (`/api/cms/*`, `/api/migration/*`)
| Method | Endpoint | Scope |
|---|---|---|
| `GET/POST/PATCH/DELETE` | `/api/cms/pages` | Page builder, section ordering, publish/unpublish, revision history |
| `GET/POST` | `/api/cms/media` | Media library upload, categorization, alt text, WebP/AVIF metadata |
| `GET/PATCH` | `/api/cms/settings` | Global school settings & campus configurations |
| `GET/POST` | `/api/migration/sync` | Run scheduled diff check against legacy domains & approve/reject discrepancies |
| `GET` | `/api/admin/audit-logs` | Immutable security & operational audit trail |
