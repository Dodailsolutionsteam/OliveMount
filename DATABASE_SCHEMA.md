# DATABASE SCHEMA — OLIVEMOUNT GLOBAL SCHOOL

Normalized PostgreSQL schema designed for Supabase (`supabase/migrations/0001_initial_schema.sql` and `0002_rls_policies.sql`).

## Module 1: Authentication & Access Control
- `profiles` (`id UUID PK -> auth.users`, `full_name`, `email`, `phone`, `whatsapp_number`, `avatar_url`, `is_active`, `manager_id`, `created_at`, `updated_at`)
- `roles` (`id`, `code UNIQUE`, `name`, `description`, `is_system`)
- `permissions` (`id`, `code UNIQUE`, `module`, `description`)
- `user_roles` (`id`, `user_id`, `role_id`, `assigned_by`, `created_at`, UNIQUE(user_id, role_id))
- `role_permissions` (`role_id`, `permission_id`, PK(role_id, permission_id))
- `user_campus_access` (`id`, `user_id`, `campus_id`, `is_default`, UNIQUE(user_id, campus_id))

## Module 2: School Structure
- `campuses` (`id`, `code UNIQUE`, `name`, `address`, `city`, `state`, `pincode`, `phone`, `email`, `whatsapp`, `affiliation_no`, `school_code`, `map_embed_url`, `is_active`)
- `academic_years` (`id`, `name`, `start_date`, `end_date`, `is_current`, `admissions_open`)
- `departments` (`id`, `campus_id`, `name`, `head_user_id`)
- `classes` (`id`, `campus_id`, `name`, `stage`, `sort_order`, `min_age_cutoff_date`)
- `sections` (`id`, `campus_id`, `class_id`, `academic_year_id`, `name`, `room_no`, `capacity`, `class_teacher_id`)
- `subjects` (`id`, `campus_id`, `code`, `name`, `stage`)
- `staff` (`id`, `profile_id`, `campus_id`, `department_id`, `employee_code`, `designation`, `qualification`, `experience_years`, `joining_date`, `status`)
- `teachers` (`id`, `staff_id`, `profile_id`, `campus_id`, `specialization`, `is_class_teacher`, `bio`, `photo_url`, `show_on_website`)
- `teacher_subject_allocations` (`id`, `teacher_id`, `section_id`, `subject_id`, `academic_year_id`)
- `parents` (`id`, `profile_id`, `occupation`, `address`, `emergency_contact`, `consent_dpdp_at`)
- `students` (`id`, `admission_no UNIQUE`, `profile_id`, `campus_id`, `academic_year_id`, `class_id`, `section_id`, `roll_number`, `full_name`, `dob`, `gender`, `blood_group`, `aadhar_masked`, `npen`, `previous_school`, `medical_notes_restricted`, `transport_route`, `photo_url`, `status`, `admitted_at`)
- `parent_students` (`parent_id`, `student_id`, `relationship`, `is_primary`, PK(parent_id, student_id))
- `student_documents` (`id`, `student_id`, `doc_type`, `storage_path`, `verified`, `uploaded_by`, `created_at`)

## Module 3: Admissions CRM
- `lead_sources` (`id`, `code UNIQUE`, `name`, `channel_type`)
- `campaigns` (`id`, `name`, `utm_source`, `utm_medium`, `utm_campaign`, `budget`, `starts_at`, `ends_at`)
- `pipeline_stages` (`id`, `slug UNIQUE`, `name`, `sort_order`, `color`, `is_terminal`, `is_won`, `is_active`)
- `leads` (`id`, `lead_code UNIQUE`, `campus_id`, `academic_year_id`, `source_id`, `campaign_id`, `stage_slug`, `parent_name`, `phone`, `whatsapp`, `email`, `student_name`, `student_dob`, `gender`, `current_school`, `previous_grade`, `interested_grade`, `residential_location`, `preferred_contact_time`, `message`, `landing_page`, `utm_data`, `assigned_to`, `priority`, `score`, `next_followup_at`, `last_contacted_at`, `lost_reason`, `consent_accepted`, `consent_at`, `duplicate_of_id`, `created_at`, `updated_at`)
- `lead_assignments` (`id`, `lead_id`, `from_user_id`, `to_user_id`, `assigned_by`, `reason`, `created_at`)
- `lead_activities` (`id`, `lead_id`, `actor_id`, `activity_type`, `summary`, `metadata`, `created_at`)
- `lead_notes` (`id`, `lead_id`, `author_id`, `note`, `is_pinned`, `created_at`)
- `followups` (`id`, `lead_id`, `assigned_to`, `due_at`, `completed_at`, `outcome`, `notes`, `status`)
- `appointments` (`id`, `lead_id`, `campus_id`, `counsellor_id`, `parent_name`, `phone`, `email`, `student_name`, `interested_grade`, `appointment_date`, `slot_time`, `interaction_type`, `status`, `feedback`, `created_at`) — **Unique Partial Index preventing double booking**
- `admission_applications` (`id`, `application_no UNIQUE`, `lead_id`, `campus_id`, `academic_year_id`, `applying_grade`, `student_data`, `parent_data`, `status`, `reviewed_by`, `approved_at`, `created_at`)
- `admission_documents` (`id`, `application_id`, `doc_type`, `storage_path`, `status`, `verified_by`, `created_at`)
- `admission_status_history` (`id`, `lead_id`, `from_stage`, `to_stage`, `changed_by`, `note`, `created_at`)

## Module 4: Academics & Parent Portal
- `attendance` (`id`, `student_id`, `section_id`, `attendance_date`, `status`, `marked_by`, `remarks`, UNIQUE(student_id, attendance_date))
- `timetables` (`id`, `section_id`, `day_of_week`, `period_no`, `start_time`, `end_time`, `subject_id`, `teacher_id`)
- `homework` (`id`, `section_id`, `subject_id`, `teacher_id`, `title`, `description`, `due_date`, `attachment_path`, `created_at`)
- `assignments` (`id`, `section_id`, `subject_id`, `teacher_id`, `title`, `instructions`, `max_marks`, `due_at`)
- `examinations` (`id`, `campus_id`, `academic_year_id`, `name`, `term`, `start_date`, `end_date`, `is_published`)
- `marks` (`id`, `examination_id`, `student_id`, `subject_id`, `marks_obtained`, `max_marks`, `grade_letter`, `remarks`, `entered_by`, UNIQUE(examination_id, student_id, subject_id))
- `grades` (`id`, `campus_id`, `grade_letter`, `min_percent`, `max_percent`, `description`)
- `report_cards` (`id`, `student_id`, `examination_id`, `total_obtained`, `total_max`, `percentage`, `attendance_pct`, `teacher_remarks`, `published_at`)
- `announcements` (`id`, `campus_id`, `target_role`, `section_id`, `title`, `body`, `published_by`, `expires_at`, `created_at`)
- `leave_requests` (`id`, `student_id`, `parent_id`, `from_date`, `to_date`, `reason`, `status`, `reviewed_by`, `review_note`, `created_at`)
- `teacher_appointments` (`id`, `parent_id`, `student_id`, `teacher_id`, `requested_date`, `slot_time`, `topic`, `status`, `teacher_response`, `created_at`)
- `parent_requests` (`id`, `parent_id`, `student_id`, `category`, `subject`, `description`, `status`, `assigned_to`, `resolution_note`, `created_at`)
- `feedback` (`id`, `parent_id`, `campus_id`, `rating`, `category`, `message`, `is_approved_public`, `created_at`)

## Module 5: Finance & Fees
- `fee_structures` (`id`, `campus_id`, `academic_year_id`, `class_id`, `name`, `admission_fee`, `tuition_fee`, `transport_fee`, `other_charges`, `installment_plan`)
- `student_fee_assignments` (`id`, `student_id`, `fee_structure_id`, `discount_amount`, `net_payable`)
- `invoices` (`id`, `invoice_no UNIQUE`, `campus_id`, `student_id`, `application_id`, `title`, `due_date`, `subtotal`, `discount_total`, `total_amount`, `paid_amount`, `status`, `created_at`)
- `payments` (`id`, `invoice_id`, `student_id`, `amount`, `method`, `gateway_provider`, `reference_no`, `status`, `collected_by`, `paid_at`)
- `payment_transactions` (`id`, `payment_id`, `gateway_order_id`, `gateway_payment_id`, `raw_status`, `payload`, `created_at`)
- `receipts` (`id`, `receipt_no UNIQUE`, `payment_id`, `student_id`, `amount`, `issued_at`)
- `discounts` (`id`, `invoice_id`, `name`, `amount`, `approved_by`, `reason`)
- `refunds` (`id`, `payment_id`, `amount`, `reason`, `status`, `approved_by`, `processed_at`)

## Module 6: CMS, Communications & System
- `pages`, `page_sections`, `menus`, `media`, `blogs`, `blog_categories`, `events`, `galleries`, `testimonials`, `faqs`, `seo_metadata`, `redirects`
- `notification_templates`, `notifications`, `message_logs`, `email_logs`, `whatsapp_logs`, `push_subscriptions`
- `audit_logs`, `activity_logs`, `system_settings`, `integrations`, `migration_jobs`, `migration_logs`, `career_applications`, `transfer_certificates`
