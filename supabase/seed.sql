-- Olivemount Global School Digital Ecosystem
-- Seed Data: Roles, Permissions, Campuses, Academic Years, Classes, 16-Stage Pipeline, CMS & Verified Institutional Facts

INSERT INTO roles (code, name, description) VALUES
  ('super_admin', 'Super Admin', 'Complete platform control'),
  ('school_admin', 'School Admin', 'School operations and configuration'),
  ('principal', 'Principal', 'Academic and school oversight'),
  ('manager', 'Manager', 'Assigned departments and team reporting'),
  ('admissions_manager', 'Admissions Manager', 'Full admissions CRM operations'),
  ('sales_executive', 'Sales Executive', 'Assigned admission leads'),
  ('counsellor', 'Counsellor', 'Assigned enquiries and campus visit appointments'),
  ('teacher', 'Teacher', 'Assigned classes, attendance, homework, marks'),
  ('accountant', 'Accountant', 'Fees, invoices, payments, receipts, financial reports'),
  ('parent', 'Parent', 'Own children profiles, academics, fees, requests'),
  ('student', 'Student', 'Own academic timetable, homework, results'),
  ('content_editor', 'Content Editor', 'Website CMS pages, media, blogs, SEO'),
  ('hr_manager', 'HR Manager', 'Staff directory and recruitment')
ON CONFLICT (code) DO NOTHING;

INSERT INTO permissions (code, module, description) VALUES
  ('crm.leads.read_all', 'crm', 'View all campus admission leads'),
  ('crm.leads.read_assigned', 'crm', 'View own assigned leads'),
  ('crm.leads.create', 'crm', 'Create admission leads'),
  ('crm.leads.update', 'crm', 'Update lead stage, notes, follow-ups'),
  ('crm.leads.assign', 'crm', 'Assign or reassign leads'),
  ('crm.leads.export', 'crm', 'Export leads CSV/Excel'),
  ('crm.pipeline.manage', 'crm', 'Configure CRM pipeline stages'),
  ('visits.read', 'visits', 'View campus visit calendar'),
  ('visits.manage', 'visits', 'Schedule, reschedule, cancel visits'),
  ('visits.complete', 'visits', 'Mark visit completed and record feedback'),
  ('students.read_all', 'students', 'View all students in campus'),
  ('students.read_assigned', 'students', 'View students in assigned sections'),
  ('students.write', 'students', 'Create, update, promote students'),
  ('students.medical.read', 'students', 'Access restricted medical/emergency notes'),
  ('academics.attendance.write', 'academics', 'Mark/edit class attendance'),
  ('academics.homework.write', 'academics', 'Create homework and assignments'),
  ('academics.marks.write', 'academics', 'Enter exam marks and remarks'),
  ('academics.timetable.manage', 'academics', 'Configure class timetables'),
  ('finance.read', 'finance', 'View fee structures, invoices, payments'),
  ('finance.write', 'finance', 'Configure fee structures and invoices'),
  ('finance.collect', 'finance', 'Record manual payments and issue receipts'),
  ('finance.refund', 'finance', 'Approve and process fee refunds'),
  ('finance.reports', 'finance', 'Access financial reports'),
  ('cms.read', 'cms', 'View CMS drafts and media library'),
  ('cms.write', 'cms', 'Edit pages, blogs, gallery, FAQs'),
  ('cms.publish', 'cms', 'Publish/unpublish CMS content'),
  ('cms.migration.review', 'cms', 'Review and approve website sync changes'),
  ('admin.users.manage', 'admin', 'Manage users and role assignments'),
  ('admin.roles.manage', 'admin', 'Configure RBAC permissions'),
  ('admin.campuses.manage', 'admin', 'Manage multi-campus configuration'),
  ('admin.settings.manage', 'admin', 'Modify global school settings'),
  ('admin.audit.read', 'admin', 'View immutable audit logs'),
  ('parent.portal.read', 'parent', 'Access Parent Portal for own children'),
  ('parent.requests.write', 'parent', 'Submit leave, appointment, support requests')
ON CONFLICT (code) DO NOTHING;

INSERT INTO campuses (code, name, address, city, state, pincode, phone, secondary_phone, email, whatsapp, affiliation_no, school_code)
VALUES (
  'ATTAPUR-MAIN',
  'Olivemount Global School — Attapur Campus',
  'Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Rajendra Nagar (M), Ranga Reddy Dist.',
  'Hyderabad',
  'Telangana',
  '500048',
  '+91 97778 57778',
  '040-29701555 / 7998877669',
  'info@olivemountglobalschool.com',
  '+91 97778 57778',
  '3630314',
  '57838'
) ON CONFLICT (code) DO NOTHING;

INSERT INTO academic_years (name, start_date, end_date, is_current, admissions_open) VALUES
  ('2026-27', '2026-04-01', '2027-03-31', TRUE, TRUE),
  ('2027-28', '2027-04-01', '2028-03-31', FALSE, TRUE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO lead_sources (code, name, channel_type) VALUES
  ('website_enquiry', 'Website Enquiry Form', 'organic'),
  ('admission_form', 'Online Application Form', 'organic'),
  ('campus_visit', 'Online Campus Visit Booking', 'organic'),
  ('whatsapp', 'WhatsApp Business', 'messaging'),
  ('phone_call', 'Phone Call', 'offline'),
  ('walk_in', 'Walk-in Desk', 'offline'),
  ('google_ads', 'Google Ads', 'paid'),
  ('facebook_ads', 'Facebook Ads', 'paid'),
  ('instagram', 'Instagram', 'social'),
  ('referral', 'Parent Referral', 'referral'),
  ('school_event', 'School Event', 'event'),
  ('manual', 'Manual Entry', 'offline')
ON CONFLICT (code) DO NOTHING;

INSERT INTO pipeline_stages (slug, name, sort_order, color, is_terminal, is_won) VALUES
  ('new_enquiry', 'New Enquiry', 1, '#2563EB', FALSE, FALSE),
  ('contact_pending', 'Contact Pending', 2, '#0EA5E9', FALSE, FALSE),
  ('contacted', 'Contacted', 3, '#06B6D4', FALSE, FALSE),
  ('interested', 'Interested', 4, '#14B8A6', FALSE, FALSE),
  ('counselling_scheduled', 'Counselling Scheduled', 5, '#10B981', FALSE, FALSE),
  ('campus_visit_scheduled', 'Campus Visit Scheduled', 6, '#84CC16', FALSE, FALSE),
  ('campus_visit_completed', 'Campus Visit Completed', 7, '#EAB308', FALSE, FALSE),
  ('application_sent', 'Application Sent', 8, '#F59E0B', FALSE, FALSE),
  ('application_submitted', 'Application Submitted', 9, '#F97316', FALSE, FALSE),
  ('documents_pending', 'Documents Pending', 10, '#EA580C', FALSE, FALSE),
  ('interaction_assessment', 'Interaction / Assessment', 11, '#8B5CF6', FALSE, FALSE),
  ('admission_approved', 'Admission Approved', 12, '#6366F1', FALSE, FALSE),
  ('fee_payment_pending', 'Fee Payment Pending', 13, '#D97706', FALSE, FALSE),
  ('admission_confirmed', 'Admission Confirmed', 14, '#16A34A', TRUE, TRUE),
  ('not_interested', 'Not Interested', 15, '#64748B', TRUE, FALSE),
  ('lost_closed', 'Lost / Closed', 16, '#DC2626', TRUE, FALSE)
ON CONFLICT (slug) DO NOTHING;
