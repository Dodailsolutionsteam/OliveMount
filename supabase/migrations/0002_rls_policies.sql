-- Olivemount Global School Digital Ecosystem
-- Migration 0002: Row Level Security (RLS) Policies & Helper Functions

CREATE OR REPLACE FUNCTION auth_has_permission(perm_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    LEFT JOIN role_permissions rp ON rp.role_id = r.id
    LEFT JOIN permissions p ON p.id = rp.permission_id
    WHERE ur.user_id = auth.uid()
      AND (r.code = 'super_admin' OR p.code = perm_code)
  );
$$;

CREATE OR REPLACE FUNCTION auth_can_access_campus(target_campus_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid() AND r.code = 'super_admin'
  ) OR EXISTS (
    SELECT 1 FROM user_campus_access uca
    WHERE uca.user_id = auth.uid() AND uca.campus_id = target_campus_id
  );
$$;

CREATE OR REPLACE FUNCTION auth_is_parent_of(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM parent_students ps
    JOIN parents p ON p.id = ps.parent_id
    WHERE p.profile_id = auth.uid()
      AND ps.student_id = target_student_id
  );
$$;

CREATE OR REPLACE FUNCTION auth_is_teacher_of_section(target_section_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM teachers t
    LEFT JOIN teacher_subject_allocations tsa ON tsa.teacher_id = t.id
    LEFT JOIN sections s ON s.id = target_section_id
    WHERE t.profile_id = auth.uid()
      AND (tsa.section_id = target_section_id OR s.class_teacher_id = auth.uid())
  );
$$;

-- Enable RLS on all sensitive tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE admission_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Profiles: own profile or admin
CREATE POLICY profiles_self_or_admin ON profiles
  FOR SELECT USING (id = auth.uid() OR auth_has_permission('admin.users.manage'));

-- Students: Parent owns child OR Teacher assigned to section OR Admin/Principal with campus access
CREATE POLICY students_read_policy ON students
  FOR SELECT USING (
    auth_is_parent_of(id)
    OR auth_is_teacher_of_section(section_id)
    OR (auth_has_permission('students.read_all') AND auth_can_access_campus(campus_id))
  );

CREATE POLICY students_write_policy ON students
  FOR ALL USING (
    auth_has_permission('students.write') AND auth_can_access_campus(campus_id)
  );

-- Attendance, Homework, Marks, Report Cards: Parent (read own child) OR Teacher (assigned section) OR Admin
CREATE POLICY attendance_access ON attendance
  FOR SELECT USING (
    auth_is_parent_of(student_id)
    OR auth_is_teacher_of_section(section_id)
    OR auth_has_permission('students.read_all')
  );

CREATE POLICY attendance_teacher_write ON attendance
  FOR INSERT WITH CHECK (
    auth_is_teacher_of_section(section_id) OR auth_has_permission('students.write')
  );

CREATE POLICY marks_access ON marks
  FOR SELECT USING (
    auth_is_parent_of(student_id)
    OR EXISTS (SELECT 1 FROM students s WHERE s.id = marks.student_id AND auth_is_teacher_of_section(s.section_id))
    OR auth_has_permission('students.read_all')
  );

CREATE POLICY report_cards_access ON report_cards
  FOR SELECT USING (
    (published_at IS NOT NULL AND auth_is_parent_of(student_id))
    OR auth_has_permission('students.read_all')
  );

-- Parent Requests & Leave Requests: Parent owns OR Authorized Staff
CREATE POLICY leave_requests_access ON leave_requests
  FOR ALL USING (
    auth_is_parent_of(student_id)
    OR EXISTS (SELECT 1 FROM students s WHERE s.id = leave_requests.student_id AND auth_is_teacher_of_section(s.section_id))
    OR auth_has_permission('students.read_all')
  );

-- Leads CRM: Managers/Admins read all in campus; Sales/Counsellors read assigned leads only
CREATE POLICY leads_read_policy ON leads
  FOR SELECT USING (
    (auth_has_permission('crm.leads.read_all') AND auth_can_access_campus(campus_id))
    OR (auth_has_permission('crm.leads.read_assigned') AND assigned_to = auth.uid())
  );

CREATE POLICY leads_update_policy ON leads
  FOR UPDATE USING (
    (auth_has_permission('crm.leads.read_all') AND auth_can_access_campus(campus_id))
    OR (auth_has_permission('crm.leads.update') AND assigned_to = auth.uid())
  );

-- Finance (Invoices, Payments, Receipts): Parent owns child OR Accountant/Admin
CREATE POLICY invoices_access ON invoices
  FOR SELECT USING (
    (student_id IS NOT NULL AND auth_is_parent_of(student_id))
    OR (auth_has_permission('finance.read') AND auth_can_access_campus(campus_id))
  );

CREATE POLICY payments_access ON payments
  FOR SELECT USING (
    (student_id IS NOT NULL AND auth_is_parent_of(student_id))
    OR auth_has_permission('finance.read')
  );

CREATE POLICY receipts_access ON receipts
  FOR SELECT USING (
    (student_id IS NOT NULL AND auth_is_parent_of(student_id))
    OR auth_has_permission('finance.read')
  );

-- CMS: Public reads published content; Editors/Admins manage all
CREATE POLICY pages_public_read ON pages
  FOR SELECT USING (status = 'published' OR auth_has_permission('cms.read'));

CREATE POLICY blogs_public_read ON blogs
  FOR SELECT USING (status = 'published' OR auth_has_permission('cms.read'));

-- Audit logs: Super Admin / authorized auditors only
CREATE POLICY audit_logs_read ON audit_logs
  FOR SELECT USING (auth_has_permission('admin.audit.read'));
