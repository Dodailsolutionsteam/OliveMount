export type RoleCode =
  | 'super_admin'
  | 'school_admin'
  | 'principal'
  | 'manager'
  | 'admissions_manager'
  | 'sales_executive'
  | 'counsellor'
  | 'teacher'
  | 'accountant'
  | 'parent'
  | 'student'
  | 'content_editor'
  | 'hr_manager';

export type PermissionCode =
  | 'crm.leads.read_all'
  | 'crm.leads.read_assigned'
  | 'crm.leads.create'
  | 'crm.leads.update'
  | 'crm.leads.assign'
  | 'crm.leads.export'
  | 'crm.pipeline.manage'
  | 'visits.read'
  | 'visits.manage'
  | 'visits.complete'
  | 'students.read_all'
  | 'students.read_assigned'
  | 'students.write'
  | 'students.promote'
  | 'students.medical.read'
  | 'academics.attendance.write'
  | 'academics.homework.write'
  | 'academics.marks.write'
  | 'academics.timetable.manage'
  | 'finance.read'
  | 'finance.write'
  | 'finance.collect'
  | 'finance.refund'
  | 'finance.reports'
  | 'cms.read'
  | 'cms.write'
  | 'cms.publish'
  | 'cms.migration.review'
  | 'admin.users.manage'
  | 'admin.roles.manage'
  | 'admin.campuses.manage'
  | 'admin.settings.manage'
  | 'admin.audit.read'
  | 'parent.portal.read'
  | 'parent.requests.write'
  | 'student.portal.read';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  roles: RoleCode[];
  campusIds: string[];
  defaultCampusId: string;
  managerId?: string | null;
  isActive: boolean;
  passwordHash: string;
  avatarUrl?: string;
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  roles: RoleCode[];
  permissions: PermissionCode[];
  campusIds: string[];
  defaultCampusId: string;
}

export interface Campus {
  id: string;
  code: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  secondaryPhone: string;
  email: string;
  whatsapp: string;
  affiliationNo: string;
  schoolCode: string;
  mapEmbedUrl: string;
  isActive: boolean;
}

export interface PipelineStage {
  slug: string;
  name: string;
  sortOrder: number;
  color: string;
  isTerminal: boolean;
  isWon: boolean;
  isActive: boolean;
}

export interface LeadActivity {
  id: string;
  leadId: string;
  actorId: string;
  actorName: string;
  activityType: 'note' | 'call' | 'whatsapp' | 'email' | 'stage_change' | 'assignment' | 'followup' | 'visit' | 'repeat_enquiry';
  summary: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  leadCode: string;
  campusId: string;
  academicYear: string;
  sourceCode: string;
  campaignName?: string;
  stageSlug: string;
  parentName: string;
  phone: string;
  whatsapp: string;
  email: string;
  studentName: string;
  studentDob?: string;
  gender?: string;
  currentSchool?: string;
  previousGrade?: string;
  interestedGrade: string;
  residentialLocation?: string;
  preferredContactTime?: string;
  message?: string;
  landingPage?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  assignedTo?: string | null;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  score: number;
  nextFollowupAt?: string | null;
  lastContactedAt?: string | null;
  lostReason?: string | null;
  consentAccepted: boolean;
  consentAt: string;
  duplicateOfId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CampusVisit {
  id: string;
  leadId?: string | null;
  campusId: string;
  counsellorId: string;
  counsellorName: string;
  parentName: string;
  phone: string;
  email: string;
  studentName: string;
  interestedGrade: string;
  appointmentDate: string;
  slotTime: string;
  interactionType: 'Campus Tour' | 'Academic Counselling' | 'Principal Interaction' | 'Interaction / Assessment';
  status: 'confirmed' | 'rescheduled' | 'completed' | 'cancelled' | 'no_show';
  feedback?: string;
  createdAt: string;
}

export interface Student {
  id: string;
  admissionNo: string;
  campusId: string;
  academicYear: string;
  className: string;
  sectionName: string;
  rollNumber: string;
  fullName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  aadharMasked: string;
  npen?: string;
  previousSchool?: string;
  medicalNotesRestricted?: string;
  transportRoute?: string;
  photoUrl?: string;
  parentUserIds: string[];
  status: 'active' | 'promoted' | 'transferred' | 'withdrawn';
  admittedAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  className: string;
  sectionName: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'half_day' | 'excused';
  markedBy: string;
  remarks?: string;
}

export interface HomeworkItem {
  id: string;
  className: string;
  sectionName: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  title: string;
  description: string;
  dueDate: string;
  createdAt: string;
}

export interface ExamMark {
  id: string;
  examName: string;
  term: string;
  studentId: string;
  subject: string;
  marksObtained: number;
  maxMarks: number;
  gradeLetter: string;
  remarks?: string;
  published: boolean;
}

export interface TimetableSlot {
  id: string;
  className: string;
  sectionName: string;
  day: string;
  period: number;
  time: string;
  subject: string;
  teacherName: string;
}

export interface ParentRequest {
  id: string;
  parentUserId: string;
  parentName: string;
  studentId: string;
  studentName: string;
  kind: 'leave' | 'teacher_appointment' | 'support' | 'feedback';
  subject: string;
  details: string;
  dateRangeOrSlot?: string;
  status: 'pending' | 'in_progress' | 'approved' | 'resolved' | 'rejected';
  responseNote?: string;
  createdAt: string;
}

export interface FeeStructure {
  id: string;
  campusId: string;
  academicYear: string;
  className: string;
  admissionFee: number;
  tuitionFee: number;
  transportFee: number;
  otherCharges: number;
  installments: number;
}

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  campusId: string;
  studentId?: string | null;
  leadId?: string | null;
  studentName: string;
  className: string;
  title: string;
  dueDate: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  status: 'unpaid' | 'partial' | 'paid' | 'overdue' | 'refunded';
  createdAt: string;
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  invoiceId: string;
  studentId?: string | null;
  studentName: string;
  amount: number;
  method: 'razorpay' | 'upi' | 'card' | 'netbanking' | 'cash' | 'cheque' | 'neft';
  referenceNo: string;
  status: 'succeeded' | 'pending' | 'failed' | 'refunded';
  collectedBy: string;
  paidAt: string;
}

export interface CmsSection {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  body?: string;
  visible: boolean;
  order: number;
  data?: Record<string, unknown>;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'published' | 'scheduled';
  metaTitle: string;
  metaDescription: string;
  version: number;
  updatedAt: string;
  sections: CmsSection[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  author: string;
  status: 'draft' | 'published';
  publishedAt: string;
}

export interface MediaAsset {
  id: string;
  folder: string;
  filename: string;
  url: string;
  webpUrl?: string;
  avifUrl?: string;
  mimeType: string;
  bytes: number;
  altText: string;
  category: string;
}

export interface DiscrepancyItem {
  id: string;
  field: string;
  domainA: string;
  domainB: string;
  domainC: string;
  recommendedValue: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface MessageLogItem {
  id: string;
  channel: 'email' | 'whatsapp' | 'sms' | 'push' | 'in_app';
  recipient: string;
  templateCode: string;
  summary: string;
  status: 'sent' | 'queued' | 'simulated' | 'failed';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface GlobalSettings {
  schoolName: string;
  tagline: string;
  affiliationNo: string;
  schoolCode: string;
  academicYear: string;
  admissionsOpen: boolean;
  announcementBarText: string;
  announcementBarLink: string;
  primaryPhone: string;
  landlinePhones: string;
  whatsappNumber: string;
  email: string;
  address: string;
  logoUrl: string;
  brandPrimaryHex: string;
  brandAccentHex: string;
  ga4Id: string;
  gtmId: string;
  metaPixelId: string;
  googleSearchConsoleId?: string;
  googleMyBusinessUrl?: string;
  googlePlaceId?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  aeoFaqSummary?: string;
  geoSummary?: string;
  myClassroomEnabled?: boolean;
  myClassroomUrl?: string;
  googleClassroomEnabled?: boolean;
  remoteClassesEnabled?: boolean;
  remoteClassProvider?: 'Google Meet' | 'Zoom' | 'Microsoft Teams' | 'MyClassroom Live';
  remoteClassDefaultUrl?: string;
}

export interface ChatSessionMessage {
  id: string;
  sender: 'parent' | 'bot' | 'staff';
  senderName: string;
  content: string;
  sources?: { title: string; href: string }[];
  createdAt: string;
}

export interface ChatSession {
  id: string;
  channel: 'rag_chat' | 'whatsapp';
  status: 'bot' | 'human_takeover' | 'closed';
  parentName?: string;
  studentName?: string;
  phone?: string;
  email?: string;
  interestedGrade?: string;
  leadId?: string;
  leadCode?: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  assignedStaffRole?: string;
  messages: ChatSessionMessage[];
  createdAt: string;
  updatedAt: string;
}
