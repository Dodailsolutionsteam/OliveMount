import { z } from 'zod';

export const phoneIndiaSchema = z
  .string()
  .trim()
  .min(10, 'Enter a valid 10-digit mobile number')
  .max(16)
  .transform((val) => val.replace(/[^\d+]/g, ''));

export const enquiryCreateSchema = z.object({
  parentName: z.string().trim().min(2, 'Parent name is required').max(120),
  phone: phoneIndiaSchema,
  whatsapp: z.string().trim().max(16).optional().default(''),
  email: z.string().trim().email('Enter a valid email address'),
  studentName: z.string().trim().min(2, 'Student name is required').max(120),
  studentDob: z.string().optional().default(''),
  gender: z.enum(['Male', 'Female', 'Other']).optional().default('Male'),
  currentSchool: z.string().trim().max(150).optional().default(''),
  previousGrade: z.string().trim().max(40).optional().default(''),
  interestedGrade: z.string().trim().min(1, 'Select interested grade').max(40),
  academicYear: z.string().trim().min(4).max(20).optional().default('2026-27'),
  campusId: z.string().trim().min(1).optional().default('campus-attapur'),
  residentialLocation: z.string().trim().max(120).optional().default(''),
  preferredContactTime: z.string().trim().max(60).optional().default('Morning (9 AM - 12 PM)'),
  sourceCode: z.string().trim().max(40).optional().default('website_enquiry'),
  message: z.string().trim().max(1000).optional().default(''),
  landingPage: z.string().trim().max(255).optional().default('/'),
  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(100).optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Parental privacy consent is required under DPDP compliance' }),
  }),
});

export const visitBookingSchema = z.object({
  campusId: z.string().trim().min(1).default('campus-attapur'),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  slotTime: z.string().trim().min(3).max(40),
  interactionType: z.enum(['Campus Tour', 'Academic Counselling', 'Principal Interaction', 'Interaction / Assessment']).default('Campus Tour'),
  parentName: z.string().trim().min(2).max(120),
  phone: phoneIndiaSchema,
  email: z.string().trim().email(),
  studentName: z.string().trim().min(2).max(120),
  interestedGrade: z.string().trim().min(1).max(40),
  counsellorId: z.string().optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Privacy consent is required' }),
  }),
});

export const leadUpdateSchema = z.object({
  stageSlug: z.string().trim().min(2).max(50).optional(),
  assignedTo: z.string().nullable().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  nextFollowupAt: z.string().nullable().optional(),
  lostReason: z.string().trim().max(250).nullable().optional(),
  note: z.string().trim().max(1000).optional(),
  activityType: z.enum(['note', 'call', 'whatsapp', 'email', 'followup']).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(4).max(128),
});

export const attendanceBatchSchema = z.object({
  className: z.string().min(1),
  sectionName: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  entries: z.array(z.object({
    studentId: z.string().min(1),
    status: z.enum(['present', 'absent', 'late', 'half_day', 'excused']),
    remarks: z.string().max(200).optional(),
  })).min(1),
});

export const homeworkCreateSchema = z.object({
  className: z.string().min(1),
  sectionName: z.string().min(1),
  subject: z.string().min(2),
  title: z.string().min(3).max(160),
  description: z.string().min(5).max(2000),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const marksEntrySchema = z.object({
  examName: z.string().min(2),
  term: z.string().min(2),
  studentId: z.string().min(1),
  subject: z.string().min(2),
  marksObtained: z.number().min(0).max(1000),
  maxMarks: z.number().min(1).max(1000),
  remarks: z.string().max(250).optional(),
  published: z.boolean().optional().default(true),
});

export const parentRequestSchema = z.object({
  studentId: z.string().min(1),
  kind: z.enum(['leave', 'teacher_appointment', 'support', 'feedback']),
  subject: z.string().min(3).max(160),
  details: z.string().min(5).max(2000),
  dateRangeOrSlot: z.string().max(100).optional(),
});

export const paymentRecordSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.number().positive(),
  method: z.enum(['razorpay', 'upi', 'card', 'netbanking', 'cash', 'cheque', 'neft']),
  referenceNo: z.string().trim().min(2).max(100).optional(),
});

export const cmsPageUpdateSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2).max(200).optional(),
  status: z.enum(['draft', 'published', 'scheduled']).optional(),
  metaTitle: z.string().min(2).max(200).optional(),
  metaDescription: z.string().min(5).max(400).optional(),
  sections: z.array(z.object({
    id: z.string(),
    type: z.string(),
    title: z.string(),
    subtitle: z.string().optional(),
    body: z.string().optional(),
    visible: z.boolean(),
    order: z.number(),
  })).optional(),
});

export const globalSettingsUpdateSchema = z.object({
  schoolName: z.string().min(2).max(150).optional(),
  tagline: z.string().max(200).optional(),
  academicYear: z.string().max(30).optional(),
  admissionsOpen: z.boolean().optional(),
  announcementBarText: z.string().max(300).optional(),
  announcementBarLink: z.string().max(200).optional(),
  primaryPhone: z.string().max(40).optional(),
  landlinePhones: z.string().max(80).optional(),
  whatsappNumber: z.string().max(40).optional(),
  email: z.string().email().optional(),
  address: z.string().max(300).optional(),
  brandPrimaryHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  brandAccentHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});
