import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from '@/lib/auth/session';
import {
  AttendanceRecord,
  AuditLog,
  BlogPost,
  Campus,
  CampusVisit,
  ChatSession,
  CmsPage,
  DiscrepancyItem,
  ExamMark,
  FeeInvoice,
  FeePayment,
  FeeStructure,
  GlobalSettings,
  HomeworkItem,
  Lead,
  LeadActivity,
  MediaAsset,
  MessageLogItem,
  NotificationItem,
  ParentRequest,
  PipelineStage,
  Student,
  TimetableSlot,
  UserProfile,
} from '@/lib/types';
import { getAllDefaultCmsPages } from '@/lib/cms/default-pages';
import { AdminModuleItem, createInitialAdminModules } from '@/lib/cms/admin-modules';
import {
  SCHOOL_ASSETS,
  VERIFIED_ACHIEVEMENTS,
  VERIFIED_FACILITIES,
  VERIFIED_FACULTY,
  VERIFIED_GALLERY_ITEMS,
} from '@/lib/data/verified-school-data';

export interface CareerSubmission {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  roleApplied: string;
  qualification: string;
  experienceYears: number;
  status: 'received' | 'shortlisted' | 'interview' | 'hired';
  createdAt: string;
}

export interface TransferCertificateRecord {
  id: string;
  tcNumber: string;
  studentName: string;
  grade: string;
  academicYear: string;
  issuedDate: string;
}

export interface PasswordResetToken {
  id: string;
  userId: string;
  email: string;
  code: string;
  expiresAt: string;
  used: boolean;
}

export interface MigrationSyncJob {
  id: string;
  sourceDomain: string;
  pagesScanned: number;
  changesDetected: number;
  status: 'completed' | 'pending_review';
  ranAt: string;
  summary: string;
}

export interface DatabaseState {
  settings: GlobalSettings;
  campuses: Campus[];
  users: UserProfile[];
  pipelineStages: PipelineStage[];
  leads: Lead[];
  leadActivities: LeadActivity[];
  visits: CampusVisit[];
  students: Student[];
  attendance: AttendanceRecord[];
  homework: HomeworkItem[];
  marks: ExamMark[];
  timetables: TimetableSlot[];
  parentRequests: ParentRequest[];
  feeStructures: FeeStructure[];
  invoices: FeeInvoice[];
  payments: FeePayment[];
  cmsPages: CmsPage[];
  blogs: BlogPost[];
  facilities: { id: string; slug: string; name: string; category: string; image: string; summary: string }[];
  faculty: { id: string; name: string; role: string; qualification: string; email: string; department: string; photo: string }[];
  achievements: { id: string; year: string; title: string; detail: string }[];
  testimonials: { id: string; authorName: string; relation: string; quote: string; rating: number; isPublished: boolean }[];
  faqs: { id: string; category: string; question: string; answer: string; isPublished: boolean }[];
  media: MediaAsset[];
  discrepancies: DiscrepancyItem[];
  notifications: NotificationItem[];
  messageLogs: MessageLogItem[];
  auditLogs: AuditLog[];
  careers: CareerSubmission[];
  transferCertificates: TransferCertificateRecord[];
  migrationJobs: MigrationSyncJob[];
  adminModules: Record<string, AdminModuleItem[]>;
  chatSessions?: ChatSession[];
  passwordResets?: PasswordResetToken[];
}

function getDbFilePath(): string {
  if (process.env.RUNTIME_DB_PATH) return process.env.RUNTIME_DB_PATH;
  if (process.env.VERCEL) return path.join('/tmp', 'olivemount-runtime-db.json');
  return path.join(process.cwd(), 'data', 'runtime-db.json');
}

export function createSeedState(): DatabaseState {
  const defaultPwdHash = hashPassword('Olivemount@2026');
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString();

  return {
    settings: {
      schoolName: 'Olivemount Global School',
      tagline: 'Building Bright Minds, a Better Tomorrow — Moulding Global Citizens through our 5-C Philosophy',
      affiliationNo: '3630314',
      schoolCode: '57838',
      academicYear: '2026-27',
      admissionsOpen: true,
      announcementBarText: 'Admissions Open for Academic Year 2026–27 (Nursery to Grade XII) | CBSE Affiliation No. 3630314',
      announcementBarLink: '/admissions/enquiry',
      primaryPhone: '+91 97778 57778',
      landlinePhones: '040-29701555 / 040-29701666 / 7998877669',
      whatsappNumber: '+91 97778 57778',
      email: 'info@olivemountglobalschool.com',
      address: 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Rajendra Nagar (M), Hyderabad, Telangana 500048',
      logoUrl: SCHOOL_ASSETS.logoPrimary,
      brandPrimaryHex: '#0D326D',
      brandAccentHex: '#F97316',
      ga4Id: process.env.NEXT_PUBLIC_GA4_ID || '',
      gtmId: process.env.NEXT_PUBLIC_GTM_ID || '',
      metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || '',
      googleSearchConsoleId: '',
      googleMyBusinessUrl: 'https://maps.google.com/?q=Olivemount+Global+School+Attapur+Hyderabad',
      googlePlaceId: '',
      seoTitle: 'Olivemount Global School | Best CBSE School in Attapur, Hyderabad',
      seoDescription: 'Olivemount Global School (CBSE Affiliation No. 3630314) in Nalanda Nagar, Attapur, Hyderabad. Nursery to Grade XII holistic education powered by the 5-C Philosophy.',
      seoKeywords: 'Best CBSE school in Attapur, Olivemount Global School Hyderabad, CBSE Nursery to Grade 12 Attapur, CognoSpace Skill Lab school Hyderabad',
      aeoFaqSummary: 'Olivemount Global School in Attapur, Hyderabad is a CBSE-affiliated (3630314) K-12 school offering Nursery to Grade XII with a 100% Class X pass rate and 98.2% top score.',
      geoSummary: 'Olivemount Global School (Attapur, Hyderabad, Telangana 500048) is a NEP 2020-aligned CBSE school (Affiliation No. 3630314, School Code 57838) featuring a 5870 sq.m campus, 50 classrooms, 7 labs including CognoSpace Composite Skill Lab, and the 5-C Philosophy.',
      myClassroomEnabled: true,
      myClassroomUrl: 'https://myclassroom.digital/',
      googleClassroomEnabled: true,
      remoteClassesEnabled: true,
      remoteClassProvider: 'Google Meet',
      remoteClassDefaultUrl: 'https://meet.google.com/',
    },
    campuses: [
      {
        id: 'campus-attapur',
        code: 'ATTAPUR-MAIN',
        name: 'Olivemount Global School — Attapur Campus',
        address: 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Rajendra Nagar (M), Ranga Reddy Dist.',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500048',
        phone: '+91 97778 57778',
        secondaryPhone: '040-29701555 / 7998877669',
        email: 'info@olivemountglobalschool.com',
        whatsapp: '+91 97778 57778',
        affiliationNo: '3630314',
        schoolCode: '57838',
        mapEmbedUrl: 'https://www.google.com/maps?q=Olivemount+Global+School+Nalanda+Nagar+Attapur+Hyderabad&output=embed',
        isActive: true,
      },
    ],
    users: [
      { id: 'usr-super', fullName: 'Joy Padayatty (Super Admin)', email: 'superadmin@olivemountglobalschool.com', phone: '9502606860', roles: ['super_admin'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-admin', fullName: 'School Operations Admin', email: 'admin@olivemountglobalschool.com', phone: '9777857778', roles: ['school_admin'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-principal', fullName: 'Uma Rajendran (Principal)', email: 'principal@olivemountglobalschool.com', phone: '9777857771', roles: ['principal'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-manager', fullName: 'P. Hemalatha (Academic & Ops Manager)', email: 'manager@olivemountglobalschool.com', phone: '9777857772', roles: ['manager'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-adm-mgr', fullName: 'Admissions Manager', email: 'admissions@olivemountglobalschool.com', phone: '7998877669', roles: ['admissions_manager'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-sales-1', fullName: 'Kiran Reddy (Sales Executive)', email: 'sales1@olivemountglobalschool.com', phone: '9849011223', roles: ['sales_executive'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', managerId: 'usr-adm-mgr', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-counsellor-1', fullName: 'Himanshi Agarwal (Counsellor)', email: 'counsellor@olivemountglobalschool.com', phone: '9849011224', roles: ['counsellor'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', managerId: 'usr-adm-mgr', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-teacher-1', fullName: 'Ansha Hiba K M (Teacher)', email: 'ansha.hiba@olivemountglobalschool.com', phone: '9849011225', roles: ['teacher'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-accountant', fullName: 'Janardhan Reddy Yenugu (Accountant)', email: 'accounts@olivemountglobalschool.com', phone: '9849011226', roles: ['accountant'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-parent-1', fullName: 'Romana Aman (Parent)', email: 'parent@olivemountglobalschool.com', phone: '9849099881', roles: ['parent'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-parent-2', fullName: 'Suresh Kulkarni (Parent)', email: 'parent2@olivemountglobalschool.com', phone: '9849099882', roles: ['parent'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-student-1', fullName: 'Ayaan Aman (Student)', email: 'student@olivemountglobalschool.com', phone: '9849099881', roles: ['student'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-editor', fullName: 'CMS Content Editor', email: 'editor@olivemountglobalschool.com', phone: '9849011227', roles: ['content_editor'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
      { id: 'usr-hr', fullName: 'HR Manager', email: 'hr@olivemountglobalschool.com', phone: '9849011228', roles: ['hr_manager'], campusIds: ['campus-attapur'], defaultCampusId: 'campus-attapur', isActive: true, passwordHash: defaultPwdHash },
    ],
    pipelineStages: [
      { slug: 'new_enquiry', name: 'New Enquiry', sortOrder: 1, color: '#2563EB', isTerminal: false, isWon: false, isActive: true },
      { slug: 'contact_pending', name: 'Contact Pending', sortOrder: 2, color: '#0EA5E9', isTerminal: false, isWon: false, isActive: true },
      { slug: 'contacted', name: 'Contacted', sortOrder: 3, color: '#06B6D4', isTerminal: false, isWon: false, isActive: true },
      { slug: 'interested', name: 'Interested', sortOrder: 4, color: '#14B8A6', isTerminal: false, isWon: false, isActive: true },
      { slug: 'counselling_scheduled', name: 'Counselling Scheduled', sortOrder: 5, color: '#10B981', isTerminal: false, isWon: false, isActive: true },
      { slug: 'campus_visit_scheduled', name: 'Campus Visit Scheduled', sortOrder: 6, color: '#84CC16', isTerminal: false, isWon: false, isActive: true },
      { slug: 'campus_visit_completed', name: 'Campus Visit Completed', sortOrder: 7, color: '#EAB308', isTerminal: false, isWon: false, isActive: true },
      { slug: 'application_sent', name: 'Application Sent', sortOrder: 8, color: '#F59E0B', isTerminal: false, isWon: false, isActive: true },
      { slug: 'application_submitted', name: 'Application Submitted', sortOrder: 9, color: '#F97316', isTerminal: false, isWon: false, isActive: true },
      { slug: 'documents_pending', name: 'Documents Pending', sortOrder: 10, color: '#EA580C', isTerminal: false, isWon: false, isActive: true },
      { slug: 'interaction_assessment', name: 'Interaction / Assessment', sortOrder: 11, color: '#8B5CF6', isTerminal: false, isWon: false, isActive: true },
      { slug: 'admission_approved', name: 'Admission Approved', sortOrder: 12, color: '#6366F1', isTerminal: false, isWon: false, isActive: true },
      { slug: 'fee_payment_pending', name: 'Fee Payment Pending', sortOrder: 13, color: '#D97706', isTerminal: false, isWon: false, isActive: true },
      { slug: 'admission_confirmed', name: 'Admission Confirmed', sortOrder: 14, color: '#16A34A', isTerminal: true, isWon: true, isActive: true },
      { slug: 'not_interested', name: 'Not Interested', sortOrder: 15, color: '#64748B', isTerminal: true, isWon: false, isActive: true },
      { slug: 'lost_closed', name: 'Lost / Closed', sortOrder: 16, color: '#DC2626', isTerminal: true, isWon: false, isActive: true },
    ],
    leads: [
      {
        id: 'lead-101',
        leadCode: 'ENQ-2026-0101',
        campusId: 'campus-attapur',
        academicYear: '2026-27',
        sourceCode: 'website_enquiry',
        campaignName: 'Attapur Admissions Search',
        stageSlug: 'campus_visit_scheduled',
        parentName: 'Deepak Sharma',
        phone: '9848012345',
        whatsapp: '9848012345',
        email: 'deepak.sharma@example.com',
        studentName: 'Aarav Sharma',
        studentDob: '2019-04-12',
        gender: 'Male',
        currentSchool: 'Little Flower Primary',
        previousGrade: 'Grade 1',
        interestedGrade: 'Grade 2',
        residentialLocation: 'Attapur',
        preferredContactTime: 'Morning (9 AM - 12 PM)',
        message: 'Looking for CBSE Grade 2 admission and school bus from Pillar 143.',
        landingPage: '/admissions/enquiry',
        utmSource: 'google',
        utmMedium: 'cpc',
        assignedTo: 'usr-sales-1',
        priority: 'high',
        score: 88,
        nextFollowupAt: `${today}T11:00:00.000Z`,
        lastContactedAt: yesterday,
        consentAccepted: true,
        consentAt: yesterday,
        createdAt: yesterday,
        updatedAt: now,
      },
      {
        id: 'lead-102',
        leadCode: 'ENQ-2026-0102',
        campusId: 'campus-attapur',
        academicYear: '2026-27',
        sourceCode: 'google_ads',
        campaignName: 'Nursery Admissions Hyderabad',
        stageSlug: 'new_enquiry',
        parentName: 'Fathima Begum',
        phone: '9989054321',
        whatsapp: '9989054321',
        email: 'fathima.b@example.com',
        studentName: 'Zoya Fatima',
        studentDob: '2023-01-18',
        gender: 'Female',
        interestedGrade: 'Nursery',
        residentialLocation: 'Upperpally',
        preferredContactTime: 'Afternoon (2 PM - 5 PM)',
        message: 'Enquiring about Nursery admission fees and play-based curriculum.',
        landingPage: '/',
        utmSource: 'google',
        utmMedium: 'cpc',
        assignedTo: null,
        priority: 'urgent',
        score: 76,
        nextFollowupAt: `${today}T15:00:00.000Z`,
        consentAccepted: true,
        consentAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'lead-103',
        leadCode: 'ENQ-2026-0103',
        campusId: 'campus-attapur',
        academicYear: '2026-27',
        sourceCode: 'whatsapp',
        stageSlug: 'interested',
        parentName: 'Praveen Rao',
        phone: '9701122334',
        whatsapp: '9701122334',
        email: 'praveen.rao@example.com',
        studentName: 'Riyan Rao',
        interestedGrade: 'Grade 6',
        residentialLocation: 'Rajendra Nagar',
        preferredContactTime: 'Morning (9 AM - 12 PM)',
        assignedTo: 'usr-sales-1',
        priority: 'high',
        score: 82,
        nextFollowupAt: yesterday, // Overdue for reminder testing
        lastContactedAt: yesterday,
        consentAccepted: true,
        consentAt: yesterday,
        createdAt: yesterday,
        updatedAt: yesterday,
      },
      {
        id: 'lead-104',
        leadCode: 'ENQ-2026-0104',
        campusId: 'campus-attapur',
        academicYear: '2026-27',
        sourceCode: 'referral',
        stageSlug: 'fee_payment_pending',
        parentName: 'Meenakshi Iyer',
        phone: '9866044556',
        whatsapp: '9866044556',
        email: 'meenakshi.iyer@example.com',
        studentName: 'Karthik Iyer',
        interestedGrade: 'Grade 8',
        residentialLocation: 'Hyderguda',
        assignedTo: 'usr-counsellor-1',
        priority: 'high',
        score: 95,
        nextFollowupAt: `${tomorrow}T10:30:00.000Z`,
        lastContactedAt: yesterday,
        consentAccepted: true,
        consentAt: yesterday,
        createdAt: yesterday,
        updatedAt: now,
      },
      {
        id: 'lead-105',
        leadCode: 'ENQ-2026-0105',
        campusId: 'campus-attapur',
        academicYear: '2026-27',
        sourceCode: 'facebook_ads',
        stageSlug: 'admission_confirmed',
        parentName: 'Romana Aman',
        phone: '9849099881',
        whatsapp: '9849099881',
        email: 'parent@olivemountglobalschool.com',
        studentName: 'Ayaan Aman',
        interestedGrade: 'Grade 5',
        residentialLocation: 'Attapur',
        assignedTo: 'usr-sales-1',
        priority: 'medium',
        score: 100,
        lastContactedAt: yesterday,
        consentAccepted: true,
        consentAt: yesterday,
        createdAt: yesterday,
        updatedAt: now,
      },
    ],
    leadActivities: [
      { id: 'act-1', leadId: 'lead-101', actorId: 'usr-sales-1', actorName: 'Kiran Reddy', activityType: 'call', summary: 'Spoke with Mr. Deepak Sharma; confirmed campus tour and transport route briefing.', createdAt: yesterday },
      { id: 'act-2', leadId: 'lead-104', actorId: 'usr-counsellor-1', actorName: 'Himanshi Agarwal', activityType: 'stage_change', summary: 'Interaction completed & approved by Principal. Admission fee invoice shared.', createdAt: yesterday },
    ],
    visits: [
      {
        id: 'visit-101',
        leadId: 'lead-101',
        campusId: 'campus-attapur',
        counsellorId: 'usr-counsellor-1',
        counsellorName: 'Himanshi Agarwal',
        parentName: 'Deepak Sharma',
        phone: '9848012345',
        email: 'deepak.sharma@example.com',
        studentName: 'Aarav Sharma',
        interestedGrade: 'Grade 2',
        appointmentDate: tomorrow,
        slotTime: '10:30 - 11:15',
        interactionType: 'Campus Tour',
        status: 'confirmed',
        createdAt: now,
      },
    ],
    students: [
      {
        id: 'stu-101',
        admissionNo: 'OMG-2026-001',
        campusId: 'campus-attapur',
        academicYear: '2026-27',
        className: 'Grade 5',
        sectionName: 'A',
        rollNumber: '05A-12',
        fullName: 'Ayaan Aman',
        dob: '2016-03-14',
        gender: 'Male',
        bloodGroup: 'O+',
        aadharMasked: 'XXXX-XXXX-4821',
        npen: 'NPEN-TS-2026-4412',
        previousSchool: 'Olivemount Primary',
        medicalNotesRestricted: 'No known allergies. Mild dust sensitivity.',
        transportRoute: 'Route 02 — Attapur Pillar 143 -> Nalanda Nagar',
        photoUrl: SCHOOL_ASSETS.visionStudent,
        parentUserIds: ['usr-parent-1'],
        status: 'active',
        admittedAt: '2024-04-05',
      },
      {
        id: 'stu-102',
        admissionNo: 'OMG-2026-002',
        campusId: 'campus-attapur',
        academicYear: '2026-27',
        className: 'Grade 2',
        sectionName: 'B',
        rollNumber: '02B-04',
        fullName: 'Sara Aman',
        dob: '2019-07-22',
        gender: 'Female',
        bloodGroup: 'A+',
        aadharMasked: 'XXXX-XXXX-8910',
        npen: 'NPEN-TS-2026-4419',
        medicalNotesRestricted: 'None',
        transportRoute: 'Route 02 — Attapur Pillar 143 -> Nalanda Nagar',
        photoUrl: SCHOOL_ASSETS.missionStudent,
        parentUserIds: ['usr-parent-1'],
        status: 'active',
        admittedAt: '2025-04-02',
      },
      {
        id: 'stu-103',
        admissionNo: 'OMG-2026-003',
        campusId: 'campus-attapur',
        academicYear: '2026-27',
        className: 'Grade 5',
        sectionName: 'A',
        rollNumber: '05A-18',
        fullName: 'Rohan Kulkarni',
        dob: '2016-09-09',
        gender: 'Male',
        bloodGroup: 'B+',
        aadharMasked: 'XXXX-XXXX-3309',
        npen: 'NPEN-TS-2026-4490',
        medicalNotesRestricted: 'Peanut allergy — carry EpiPen notice with nurse.',
        transportRoute: 'Route 04 — Upperpally -> Hyderguda',
        parentUserIds: ['usr-parent-2'],
        status: 'active',
        admittedAt: '2023-06-12',
      },
    ],
    attendance: [
      { id: 'att-1', studentId: 'stu-101', className: 'Grade 5', sectionName: 'A', date: today, status: 'present', markedBy: 'usr-teacher-1' },
      { id: 'att-2', studentId: 'stu-102', className: 'Grade 2', sectionName: 'B', date: today, status: 'present', markedBy: 'usr-teacher-1' },
      { id: 'att-3', studentId: 'stu-103', className: 'Grade 5', sectionName: 'A', date: today, status: 'absent', markedBy: 'usr-teacher-1', remarks: 'Informed fever leave' },
    ],
    homework: [
      {
        id: 'hw-1',
        className: 'Grade 5',
        sectionName: 'A',
        subject: 'English',
        teacherId: 'usr-teacher-1',
        teacherName: 'Ansha Hiba K M',
        title: 'Descriptive Paragraph: Our 5-C Values in Daily Life',
        description: 'Write a 150-word paragraph illustrating Communication and Character using an example from school assembly.',
        dueDate: tomorrow,
        createdAt: now,
      },
      {
        id: 'hw-2',
        className: 'Grade 5',
        sectionName: 'A',
        subject: 'Mathematics',
        teacherId: 'usr-teacher-1',
        teacherName: 'Ansha Hiba K M',
        title: 'Fractions & Decimals Practice Sheet 4',
        description: 'Complete exercises 1–10 from the CBSE Math Lab workbook.',
        dueDate: tomorrow,
        createdAt: now,
      },
      {
        id: 'hw-3',
        className: 'Grade 2',
        sectionName: 'B',
        subject: 'EVS',
        teacherId: 'usr-teacher-1',
        teacherName: 'Ansha Hiba K M',
        title: 'Plants Around Our Campus',
        description: 'Draw and label 3 medicinal or flowering plants you observed in the school garden.',
        dueDate: tomorrow,
        createdAt: now,
      },
    ],
    marks: [
      { id: 'mk-1', examName: 'Periodic Test 1', term: 'Term 1 (2026-27)', studentId: 'stu-101', subject: 'English', marksObtained: 46, maxMarks: 50, gradeLetter: 'A1', remarks: 'Strong articulation', published: true },
      { id: 'mk-2', examName: 'Periodic Test 1', term: 'Term 1 (2026-27)', studentId: 'stu-101', subject: 'Mathematics', marksObtained: 44, maxMarks: 50, gradeLetter: 'A1', remarks: 'Good analytical accuracy', published: true },
      { id: 'mk-3', examName: 'Periodic Test 1', term: 'Term 1 (2026-27)', studentId: 'stu-102', subject: 'English', marksObtained: 48, maxMarks: 50, gradeLetter: 'A1', remarks: 'Very enthusiastic', published: true },
      { id: 'mk-4', examName: 'Periodic Test 1', term: 'Term 1 (2026-27)', studentId: 'stu-103', subject: 'English', marksObtained: 41, maxMarks: 50, gradeLetter: 'A2', remarks: 'Consistent effort', published: true },
    ],
    timetables: [
      { id: 'tt-1', className: 'Grade 5', sectionName: 'A', day: 'Monday', period: 1, time: '08:30 - 09:15', subject: 'English', teacherName: 'Ansha Hiba K M' },
      { id: 'tt-2', className: 'Grade 5', sectionName: 'A', day: 'Monday', period: 2, time: '09:15 - 10:00', subject: 'Mathematics', teacherName: 'Priya Kannan' },
      { id: 'tt-3', className: 'Grade 5', sectionName: 'A', day: 'Monday', period: 3, time: '10:15 - 11:00', subject: 'Science Lab', teacherName: 'Uma Rajendran' },
      { id: 'tt-4', className: 'Grade 5', sectionName: 'A', day: 'Monday', period: 4, time: '11:00 - 11:45', subject: 'CognoSpace Skill Lab', teacherName: 'Tech Faculty' },
      { id: 'tt-5', className: 'Grade 2', sectionName: 'B', day: 'Monday', period: 1, time: '08:30 - 09:15', subject: 'English Literacy', teacherName: 'Thanam Anitha Mary' },
      { id: 'tt-6', className: 'Grade 2', sectionName: 'B', day: 'Monday', period: 2, time: '09:15 - 10:00', subject: 'Numeracy & Math Lab', teacherName: 'Nusrath Fatima' },
    ],
    parentRequests: [
      {
        id: 'req-1',
        parentUserId: 'usr-parent-1',
        parentName: 'Romana Aman',
        studentId: 'stu-101',
        studentName: 'Ayaan Aman',
        kind: 'teacher_appointment',
        subject: 'Discuss Periodic Test 1 & Olympiad preparation',
        details: 'Would like a 15-minute PTM slot after school hours to review Ayaan\'s Science and English readiness.',
        dateRangeOrSlot: `${tomorrow} 15:15`,
        status: 'pending',
        createdAt: yesterday,
      },
    ],
    feeStructures: [
      { id: 'fs-nursery', campusId: 'campus-attapur', academicYear: '2026-27', className: 'Nursery', admissionFee: 15000, tuitionFee: 68000, transportFee: 24000, otherCharges: 6000, installmentPlan: 3 } as unknown as FeeStructure,
      { id: 'fs-grade2', campusId: 'campus-attapur', academicYear: '2026-27', className: 'Grade 2', admissionFee: 15000, tuitionFee: 78000, transportFee: 24000, otherCharges: 7500, installments: 3 },
      { id: 'fs-grade5', campusId: 'campus-attapur', academicYear: '2026-27', className: 'Grade 5', admissionFee: 15000, tuitionFee: 84000, transportFee: 24000, otherCharges: 8000, installments: 3 },
      { id: 'fs-grade8', campusId: 'campus-attapur', academicYear: '2026-27', className: 'Grade 8', admissionFee: 20000, tuitionFee: 94000, transportFee: 24000, otherCharges: 9500, installments: 3 },
    ].map((f) => ({ ...f, installments: (f as { installments?: number }).installments ?? 3 })),
    invoices: [
      {
        id: 'inv-1001',
        invoiceNo: 'INV-OMG-2026-1001',
        campusId: 'campus-attapur',
        studentId: 'stu-101',
        studentName: 'Ayaan Aman',
        className: 'Grade 5',
        title: 'Term 1 Tuition & Lab Fee (2026–27)',
        dueDate: today,
        subtotal: 36000,
        discountAmount: 0,
        totalAmount: 36000,
        paidAmount: 36000,
        status: 'paid',
        createdAt: yesterday,
      },
      {
        id: 'inv-1002',
        invoiceNo: 'INV-OMG-2026-1002',
        campusId: 'campus-attapur',
        studentId: 'stu-102',
        studentName: 'Sara Aman',
        className: 'Grade 2',
        title: 'Term 2 Tuition & Transport Fee (2026–27)',
        dueDate: tomorrow,
        subtotal: 34000,
        discountAmount: 2000,
        totalAmount: 32000,
        paidAmount: 0,
        status: 'unpaid',
        createdAt: now,
      },
      {
        id: 'inv-1003',
        invoiceNo: 'INV-OMG-2026-1003',
        campusId: 'campus-attapur',
        studentId: 'stu-103',
        studentName: 'Rohan Kulkarni',
        className: 'Grade 5',
        title: 'Term 1 Tuition & Activity Fee (2026–27)',
        dueDate: tomorrow,
        subtotal: 36000,
        discountAmount: 0,
        totalAmount: 36000,
        paidAmount: 18000,
        status: 'partial',
        createdAt: yesterday,
      },
    ],
    payments: [
      {
        id: 'pay-5001',
        receiptNo: 'RCPT-OMG-2026-5001',
        invoiceId: 'inv-1001',
        studentId: 'stu-101',
        studentName: 'Ayaan Aman',
        amount: 36000,
        method: 'upi',
        referenceNo: 'UPI-6234981201',
        status: 'succeeded',
        collectedBy: 'Online Gateway',
        paidAt: yesterday,
      },
      {
        id: 'pay-5002',
        receiptNo: 'RCPT-OMG-2026-5002',
        invoiceId: 'inv-1003',
        studentId: 'stu-103',
        studentName: 'Rohan Kulkarni',
        amount: 18000,
        method: 'neft',
        referenceNo: 'NEFT-HDFC-99102',
        status: 'succeeded',
        collectedBy: 'Janardhan Reddy Yenugu',
        paidAt: yesterday,
      },
    ],
    cmsPages: getAllDefaultCmsPages(now),
    facilities: VERIFIED_FACILITIES.map((f, i) => ({ id: `fac-${i + 1}`, ...f })),
    faculty: VERIFIED_FACULTY.map((f, i) => ({ id: `faculty-${i + 1}`, ...f })),
    achievements: VERIFIED_ACHIEVEMENTS.map((a, i) => ({ id: `ach-${i + 1}`, ...a })),
    blogs: [
      {
        id: 'blog-1',
        slug: 'cbse-class-x-board-results-2025',
        title: 'Grade X Students Shine in CBSE Board Examination 2025 — 100% Pass Result',
        category: 'Academic Results',
        excerpt: '64 students appeared with 100% pass percentage, top score 492/500 (98.4%), and 18 students scoring above 90%.',
        content: 'We are thrilled to announce the stellar performance of our Grade X students in the CBSE Board Examination 2025. Total Students Appeared: 64. Pass Percentage: 100%. Top Score: 492/500 (98.4%). Students Scoring Above 90%: 18. Students Scoring Above 80%: 33. Class Average: 79%.',
        featuredImage: SCHOOL_ASSETS.academicsStudents,
        author: 'Olivemount Academic Desk',
        status: 'published',
        publishedAt: '2025-05-17T09:00:00.000Z',
      },
      {
        id: 'blog-2',
        slug: 'cognospace-composite-skill-lab-launch',
        title: 'CognoSpace Composite Skill Lab Launches at Olivemount Attapur',
        category: 'Innovation & STEM',
        excerpt: 'Hands-on 21st-century experiential learning in robotics, design thinking, and AI readiness.',
        content: 'Olivemount Global School Attapur collaborated with CognoSpace to introduce a state-of-the-art Composite Skill Lab fostering critical thinking, problem-solving abilities, and practical STEM fluency.',
        featuredImage: VERIFIED_FACILITIES[4].image,
        author: 'STEM & Innovation Team',
        status: 'published',
        publishedAt: '2025-11-10T09:00:00.000Z',
      },
      {
        id: 'blog-3',
        slug: 'investiture-ceremony-student-council',
        title: 'Investiture Ceremony & Prefectorial Board Induction',
        category: 'Campus Life',
        excerpt: 'Elected student council leaders take the oath of accountability and service.',
        content: 'Through nomination forms, panel interviews, campaigning, and voting, Olivemount inducted its student council prefectorial board with Retired IAF Officer Mr. Ramesh Pothina as Chief Guest alongside Principal and leadership.',
        featuredImage: SCHOOL_ASSETS.aboutClassroom,
        author: 'Campus Editorial',
        status: 'published',
        publishedAt: '2024-07-10T09:00:00.000Z',
      },
    ],
    testimonials: [
      {
        id: 'test-1',
        authorName: 'Romana Aman',
        relation: 'Parent — Olivemount Global School',
        quote: 'Olivemount School has wonderful management, outstanding infrastructure, and vibrant, skilled teachers who have a strong positive impact on students\' attitude and personality. Loving to be part of the Olivemount Global School family.',
        rating: 5,
        isPublished: true,
      },
      {
        id: 'test-2',
        authorName: 'Parent Community — Attapur',
        relation: 'Primary Wing Parent',
        quote: 'The 5-C framework and regular parent-teacher communication give us complete confidence in our child\'s foundational literacy, values, and curiosity.',
        rating: 5,
        isPublished: true,
      },
    ],
    faqs: [
      { id: 'faq-1', category: 'Admissions', question: 'What curriculum does Olivemount Global School follow?', answer: 'Olivemount Global School follows the CBSE curriculum (Affiliation No. 3630314, School Code 57838) aligned with NEP 2020 from Nursery to Grade XII.', isPublished: true },
      { id: 'faq-2', category: 'Admissions', question: 'What is the admission timeline for the upcoming academic year?', answer: 'Pre-Primary admissions open in October/November, Grades I–IX in December (subject to vacancy), Grade XI in December/January, and Grades X & XII as per CBSE transfer norms.', isPublished: true },
      { id: 'faq-3', category: 'Admissions', question: 'What documents are required for admission?', answer: '3 passport photos (student, parents, guardian), Birth Certificate copy, Transfer Certificate (Grade II+), Blood Group proof, Aadhar Card copies, Community Certificate (if applicable), and mandatory NPEN.', isPublished: true },
      { id: 'faq-4', category: 'Admissions', question: 'Is there any relaxation in age criteria?', answer: 'No. Olivemount strictly abides by CBSE and Telangana State Government age cutoffs (31st May cutoff) without age relaxation.', isPublished: true },
      { id: 'faq-5', category: 'Campus & Safety', question: 'How can parents schedule a campus visit?', answer: 'Parents can book a confirmed campus tour or academic counselling slot online via /admissions/visit or call +91 97778 57778.', isPublished: true },
      { id: 'faq-6', category: 'Academics', question: 'How are parents updated on student progress and PTMs?', answer: 'Parents receive real-time attendance, homework, and exam updates through the Parent Portal and scheduled PTMs after Periodic Tests and Term-End Examinations.', isPublished: true },
    ],
    media: [
      { id: 'med-1', folder: 'brand', filename: 'logo_56cab26d.png', url: SCHOOL_ASSETS.logoPrimary, mimeType: 'image/png', bytes: 90862, altText: 'Olivemount Global School Official Crest Logo', category: 'Brand' },
      { id: 'med-2', folder: 'campus', filename: 'about-campus_b2534d29.jpg', url: SCHOOL_ASSETS.heroCampus, mimeType: 'image/jpeg', bytes: 334179, altText: 'Olivemount Global School Attapur Campus Building', category: 'Campus' },
      ...VERIFIED_GALLERY_ITEMS.map((g, i) => ({
        id: `med-gal-${i + 1}`,
        folder: 'gallery',
        filename: path.basename(g.image),
        url: g.image,
        mimeType: 'image/jpeg',
        bytes: 120000,
        altText: `${g.album} — ${g.title}`,
        category: g.album,
      })),
    ],
    discrepancies: [
      { id: 'disc-1', field: 'Principal Name', domainA: 'Padayatty Vareed Joy (olivemountglobalschool.com)', domainB: 'Uma Rajendran (olivemountschool.com)', domainC: 'Mrs. Mamidi John Tanuja (olivemountschool.in)', recommendedValue: 'Confirm active Principal for SARAS & Public Pages', status: 'pending' },
      { id: 'disc-2', field: 'Street Number in Address', domainA: 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur', domainB: 'Street No. 15, Nalanda Nagar (facilities says Gachibowli error)', domainC: 'Street No. 1, Nalanda Nagar, Upperpally(V), Attapur', recommendedValue: 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Hyderabad - 500048', status: 'pending' },
      { id: 'disc-3', field: 'Primary Contact Phone', domainA: '7998877669 / 040-29701555', domainB: '+91 97778 57778', domainC: '+91 97778 57778 / 04029887778', recommendedValue: '+91 97778 57778 (Admissions) & 040-29701555 (Office)', status: 'pending' },
      { id: 'disc-4', field: 'Official School Name', domainA: 'OLIVEMOUNT GLOBAL SCHOOL', domainB: 'OLIVEMOUNT SCHOOL', domainC: 'OLIVEMOUNT SCHOOL', recommendedValue: 'OLIVEMOUNT GLOBAL SCHOOL', status: 'pending' },
      { id: 'disc-5', field: 'Teaching Staff Count', domainA: 'Faculty cards (~10 listed)', domainB: '150+ Educators (marketing copy)', domainC: '24 Teachers (6 PGT, 6 TGT, 6 PRT in SARAS)', recommendedValue: 'Use SARAS verified count (24+) & remove inflated placeholders', status: 'pending' },
    ],
    notifications: [
      { id: 'notif-1', userId: 'usr-sales-1', title: 'Overdue Follow-up: Riyan Rao (Grade 6)', body: 'Follow-up scheduled for Praveen Rao is overdue. Please call 9701122334.', link: '/crm', isRead: false, createdAt: now },
      { id: 'notif-2', userId: 'usr-adm-mgr', title: 'Unassigned New Enquiry: Zoya Fatima', body: 'New Google Ads Nursery enquiry from Upperpally needs executive assignment.', link: '/crm', isRead: false, createdAt: now },
      { id: 'notif-3', userId: 'usr-parent-1', title: 'Fee Invoice Ready: Sara Aman (Grade 2)', body: 'Term 2 Tuition & Transport invoice INV-OMG-2026-1002 is due.', link: '/parent', isRead: false, createdAt: now },
    ],
    messageLogs: [
      { id: 'mlog-1', channel: 'whatsapp', recipient: '9848012345', templateCode: 'VISIT_CONFIRMED', summary: 'Campus Tour confirmed for Aarav Sharma at Attapur Campus.', status: 'simulated', createdAt: now },
      { id: 'mlog-2', channel: 'email', recipient: 'deepak.sharma@example.com', templateCode: 'ENQUIRY_ACK', summary: 'Thank you for enquiring at Olivemount Global School.', status: 'simulated', createdAt: yesterday },
    ],
    auditLogs: [
      { id: 'aud-1', actorId: 'usr-super', actorName: 'Joy Padayatty (Super Admin)', action: 'MIGRATION_IMPORT', entityType: 'cms', entityId: 'phase-1-crawl', summary: 'Imported 655 images & 40 official PDFs from 3 Olivemount domains (Dodail excluded).', createdAt: now },
    ],
    careers: [
      { id: 'car-1', fullName: 'Sravanthi Nair', email: 'sravanthi.n@example.com', phone: '9848123123', roleApplied: 'Secondary Teacher (Mathematics)', qualification: 'M.Sc. Mathematics, B.Ed.', experienceYears: 6, status: 'shortlisted', createdAt: yesterday },
    ],
    transferCertificates: [
      { id: 'tc-1', tcNumber: 'OMG/TC/2025-26/014', studentName: 'Rohan Verma', grade: 'Grade 7', academicYear: '2025-26', issuedDate: '2026-03-28' },
      { id: 'tc-2', tcNumber: 'OMG/TC/2025-26/022', studentName: 'Ananya Deshmukh', grade: 'Grade 10', academicYear: '2025-26', issuedDate: '2026-04-12' },
    ],
    migrationJobs: [
      {
        id: 'mig-job-1',
        sourceDomain: 'olivemountglobalschool.com + olivemountschool.com + olivemountschool.in',
        pagesScanned: 243,
        changesDetected: 5,
        status: 'pending_review',
        ranAt: now,
        summary: 'Initial Phase 1 migration completed; 5 institutional discrepancies queued for management sign-off.',
      },
    ],
    adminModules: createInitialAdminModules(),
    chatSessions: [],
    passwordResets: [],
  };
}

let cachedState: DatabaseState | null = null;
let cachedMtimeMs = 0;
let cachedFilePath = '';

export function readDb(): DatabaseState {
  const filePath = getDbFilePath();
  if (cachedState && cachedFilePath === filePath && process.env.NODE_ENV !== 'test') {
    try {
      const stat = fs.statSync(filePath);
      if (stat.mtimeMs === cachedMtimeMs) {
        return cachedState;
      }
    } catch {
      return cachedState;
    }
  }
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseState;
      const defaults = getAllDefaultCmsPages(new Date().toISOString());
      let changed = false;
      for (const def of defaults) {
        const existing = parsed.cmsPages.find((p) => p.slug === def.slug);
        if (!existing) {
          parsed.cmsPages.push(def);
          changed = true;
        } else if (existing.version === 1 && existing.sections.length < def.sections.length) {
          existing.sections = def.sections;
          changed = true;
        }
      }
      if (!parsed.settings.seoTitle) {
        parsed.settings.seoTitle = 'Olivemount Global School | Best CBSE School in Attapur, Hyderabad';
        parsed.settings.seoDescription = parsed.settings.seoDescription || 'Olivemount Global School (CBSE Affiliation No. 3630314) in Nalanda Nagar, Attapur, Hyderabad.';
        parsed.settings.seoKeywords = parsed.settings.seoKeywords || 'Best CBSE school in Attapur, Olivemount Global School Hyderabad';
        parsed.settings.aeoFaqSummary = parsed.settings.aeoFaqSummary || 'Olivemount Global School in Attapur, Hyderabad is a CBSE-affiliated (3630314) K-12 school offering Nursery to Grade XII.';
        parsed.settings.geoSummary = parsed.settings.geoSummary || 'Olivemount Global School (Attapur, Hyderabad 500048) — CBSE Affiliation No. 3630314, School Code 57838.';
        changed = true;
      }
      if (!parsed.facilities) {
        parsed.facilities = VERIFIED_FACILITIES.map((f, i) => ({ id: `fac-${i + 1}`, ...f }));
        changed = true;
      }
      if (!parsed.faculty) {
        parsed.faculty = VERIFIED_FACULTY.map((f, i) => ({ id: `faculty-${i + 1}`, ...f }));
        changed = true;
      }
      if (!parsed.achievements) {
        parsed.achievements = VERIFIED_ACHIEVEMENTS.map((a, i) => ({ id: `ach-${i + 1}`, ...a }));
        changed = true;
      }
      if (!parsed.adminModules) {
        parsed.adminModules = createInitialAdminModules();
        changed = true;
      } else {
        const defaultsMap = createInitialAdminModules();
        for (const [slug, items] of Object.entries(defaultsMap)) {
          if (!parsed.adminModules[slug]) {
            parsed.adminModules[slug] = items;
            changed = true;
          }
        }
      }
      if (!parsed.chatSessions) {
        parsed.chatSessions = [];
        changed = true;
      }
      if (changed) writeDb(parsed);
      cachedState = parsed;
      cachedFilePath = filePath;
      try {
        cachedMtimeMs = fs.statSync(filePath).mtimeMs;
      } catch {}
      return parsed;
    }
  } catch {}
  const seeded = createSeedState();
  writeDb(seeded);
  return seeded;
}

export function writeDb(state: DatabaseState): void {
  const filePath = getDbFilePath();
  cachedState = state;
  cachedFilePath = filePath;
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf8');
    cachedMtimeMs = fs.statSync(filePath).mtimeMs;
  } catch (err) {
    console.warn('writeDb: failed to persist database file, using in-memory cache', err);
  }
}

export function resetDbCache(): void {
  cachedState = null;
  cachedMtimeMs = 0;
  cachedFilePath = '';
}

export function updateDb(mutator: (db: DatabaseState) => void): DatabaseState {
  const db = readDb();
  mutator(db);
  writeDb(db);
  return db;
}

export function appendAudit(
  db: DatabaseState,
  actorId: string,
  actorName: string,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): void {
  db.auditLogs.unshift({
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actorId,
    actorName,
    action,
    entityType,
    entityId,
    summary,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 500) db.auditLogs.length = 500;
}
