# USER ROLES AND PERMISSIONS (RBAC)

## 1. Role Definitions (13 System Roles)

| Role Code | Role Name | Primary Scope & Access |
|---|---|---|
| `super_admin` | Super Admin | Unrestricted access across all campuses, modules, RBAC, global settings, migrations, and audit logs. |
| `school_admin` | School Admin | Full school operations, students, staff, classes, academic years, and campus settings (cannot alter Super Admin system keys). |
| `principal` | Principal | Academic oversight, staff/teacher performance, student discipline/progress, approvals, analytics across assigned campus. |
| `manager` | Manager | Assigned department oversight, admission executive monitoring, lead reassignment, follow-up compliance, reports. |
| `admissions_manager` | Admissions Manager | Full admissions CRM, pipeline customization, bulk import/export, campaign attribution, visit calendar, executive targets. |
| `sales_executive` | Sales Executive | Assigned leads only, call/WhatsApp/note logs, follow-up scheduling, pipeline stage updates, personal target metrics. |
| `counsellor` | Counsellor | Assigned enquiries and campus visit appointments, visit feedback, counselling notes, parent scheduling. |
| `teacher` | Teacher | Assigned classes/sections/subjects only: attendance, homework, assignments, marks entry, remarks, parent appointment responses. |
| `accountant` | Accountant | Fee structures, student fee assignments, invoices, manual & online payments, receipts, concessions, refunds, financial reports. |
| `parent` | Parent | Strictly own linked children (`parent_students`): profiles, attendance, timetable, homework, marks, fee invoices/receipts, leave/support requests. |
| `student` | Student | Strictly own academic profile: timetable, homework, assignments, exam schedule, published report cards. |
| `content_editor` | Content Editor | CMS pages, homepage sections, blogs, news/events, gallery, FAQs, faculty profiles, media library, SEO metadata, migration review queue. |
| `hr_manager` | HR Manager | Staff & teacher onboarding, departments, job postings, career applications, staff records. |

## 2. Granular Permission Matrix

Permissions follow `<module>.<action>` naming enforced in **both** API route middleware (`requirePermission()`) and PostgreSQL RLS policies (`auth_has_permission()`):

- `crm.leads.read_all`, `crm.leads.read_assigned`, `crm.leads.create`, `crm.leads.update`, `crm.leads.assign`, `crm.leads.export`, `crm.pipeline.manage`
- `visits.read`, `visits.manage`, `visits.complete`
- `students.read_all`, `students.read_assigned`, `students.write`, `students.promote`, `students.medical.read`
- `academics.attendance.write`, `academics.homework.write`, `academics.marks.write`, `academics.timetable.manage`
- `finance.read`, `finance.write`, `finance.collect`, `finance.refund`, `finance.reports`
- `cms.read`, `cms.write`, `cms.publish`, `cms.migration.review`
- `admin.users.manage`, `admin.roles.manage`, `admin.campuses.manage`, `admin.settings.manage`, `admin.audit.read`
- `parent.portal.read`, `parent.requests.write`

## 3. Enforcement Layers
1. **Middleware & Server Session (`src/lib/auth/rbac.ts`):** Validates authenticated user, active status, campus access (`user_campus_access`), role permissions, and record ownership (`assigned_to`, `parent_students`, `teacher_allocations`).
2. **PostgreSQL Row Level Security (`supabase/migrations/0002_rls_policies.sql`):** Helper SQL functions (`has_permission()`, `can_access_campus()`, `is_parent_of()`, `is_teacher_of_student()`) enforce isolation at the database level so even direct Supabase queries cannot leak cross-parent or cross-campus records.
3. **Immutable Audit Trail (`audit_logs`):** Every role change, lead reassignment, student medical edit, payment/refund, CMS publish, and export writes `{actor_id, action, entity_type, entity_id, old_values, new_values, ip_address, created_at}`.
