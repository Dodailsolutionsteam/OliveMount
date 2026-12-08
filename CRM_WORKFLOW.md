# CRM WORKFLOW — ADMISSIONS & LEAD LIFECYCLE

## 1. Multi-Channel Lead Capture
Every enquiry from any source enters `leads` with normalized phone (`E.164` / 10-digit India), email, student name, interested grade, campus, UTM/campaign metadata, landing page, and DPDP consent timestamp:
- Public Website Enquiry Form (`/admissions/enquiry`)
- Homepage Quick Enquiry Drawer
- Online Application Form
- Campus Visit Booking (`/admissions/visit`)
- WhatsApp Business Webhook
- Walk-in / Phone Desk Manual Entry
- Excel/CSV Bulk Import (Admissions Manager / Admin)
- Google Ads, Meta Ads, Referral Campaigns

## 2. Duplicate Detection Engine
Before inserting a new lead, `detectDuplicateLead()` checks:
1. Exact normalized phone OR WhatsApp number + student name similarity
2. Exact email + student DOB / student name
If a match exists:
- Public submissions append a `lead_activities` note (`repeat_enquiry`) and alert the existing owner instead of creating a duplicate row (or flag `duplicate_of_lead_id` if forced by admin).

## 3. 16-Stage Customizable Kanban Pipeline
| # | Stage Slug | Stage Name | SLA / Next Action |
|---:|---|---|---|
| 1 | `new_enquiry` | New Enquiry | Auto-acknowledge (Email/WhatsApp); assign executive within 15 min |
| 2 | `contact_pending` | Contact Pending | First call attempt required |
| 3 | `contacted` | Contacted | Qualify grade, campus, timeline; schedule next follow-up |
| 4 | `interested` | Interested | Share fee brochure & invite for counselling/visit |
| 5 | `counselling_scheduled` | Counselling Scheduled | Assign counsellor & send reminder |
| 6 | `campus_visit_scheduled` | Campus Visit Scheduled | Linked to `appointments` slot (double-booking locked) |
| 7 | `campus_visit_completed` | Campus Visit Completed | Record visit feedback & trigger application link |
| 8 | `application_sent` | Application Sent | Send online admission application form |
| 9 | `application_submitted` | Application Submitted | Review applicant details |
| 10 | `documents_pending` | Documents Pending | Track Birth Cert, TC, Aadhar, Photos, Blood Group, NPEN |
| 11 | `interaction_assessment` | Interaction / Assessment | Schedule student interaction / assessment |
| 12 | `admission_approved` | Admission Approved | Principal / Admissions Manager approval |
| 13 | `fee_payment_pending` | Fee Payment Pending | Generate admission fee invoice & payment link |
| 14 | `admission_confirmed` | Admission Confirmed | Auto-provision Student record + Parent Portal account |
| 15 | `not_interested` | Not Interested | Capture structured lost reason |
| 16 | `lost_closed` | Lost / Closed | Archive with reason for conversion analytics |

## 4. Mandatory Follow-up & Escalation Rules
- Every active lead (stages 1–13) requires `next_followup_at`.
- Dashboard surfaces 7 operational queues: **Today's Follow-ups**, **Overdue Follow-ups**, **Upcoming Follow-ups**, **Uncontacted Enquiries**, **Unassigned Leads**, **Pending Campus Visits**, **Awaiting Applications**.
- Overdue follow-ups trigger in-app notifications to both the assigned executive and their reporting manager.
