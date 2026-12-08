# ADMISSION WORKFLOW — ENQUIRY TO ENROLLED STUDENT

## End-to-End Conversion State Machine

1. **Enquiry Capture & Consent**
   - Parent submits enquiry or books a campus visit with explicit DPDP privacy consent (`consent_accepted = true`, `consent_timestamp`).
   - System runs duplicate check, calculates initial **Lead Score** (0–100 based on campus fit, academic year proximity, phone/email completeness, visit intent), assigns an executive (round-robin or manual), and logs `admission_status_history`.

2. **Counselling & Campus Visit**
   - Parent picks date, campus, time slot (e.g. `09:30–10:15`, `10:30–11:15`, `11:30–12:15`, `14:00–14:45`, `15:00–15:45`), and interaction type (`Campus Tour`, `Principal Interaction`, `Academic Counselling`, `Assessment`).
   - Database unique partial index on `(campus_id, appointment_date, slot_time, counsellor_id)` where `status NOT IN ('cancelled', 'rescheduled')` prevents double booking atomically.

3. **Application & Document Verification**
   - Lead progresses to `application_submitted` (`admission_applications` record created with application number `OMG-2026-XXXX`).
   - Required documents checklist (aligned with migrated `admission-procedure`):
     1. Student, Parents & Guardian passport photos
     2. Date of Birth Certificate
     3. Transfer Certificate (for Grade II+)
     4. Blood Group Proof
     5. Aadhar Card (Student & Parents)
     6. Community Certificate (if applicable)
     7. NPEN (National Personal Education Number)

4. **Assessment, Approval & Fee Settlement**
   - Principal/Admissions Manager marks application `approved`.
   - Finance generates Admission + Term 1 Fee Invoice (`invoices`) linked to the application.
   - Upon payment confirmation (online gateway or accountant manual receipt), system triggers **Admission Conversion**:
     - Creates/links `parents` user profile + `students` record (`OMG-STU-XXXX`)
     - Assigns `campus_id`, `academic_year_id`, `class_id`, `section_id`, `roll_number`
     - Links `parent_students`
     - Moves lead stage to `admission_confirmed` and sends welcome notification with Parent Portal login instructions.
