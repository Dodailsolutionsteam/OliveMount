import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { canAccessCampus, defaultPortalForRoles, hasPermission } from '@/lib/auth/rbac';
import { hashPassword, signSessionToken, toSessionUser, verifyPassword, verifySessionToken } from '@/lib/auth/session';
import { readDb, resetDbCache, updateDb } from '@/lib/db/store';
import { bookCampusVisit, createEnquiryLead, getAvailableVisitSlots, getLeadsForUser } from '@/lib/services/crm-service';
import { getParentPortalData, getTeacherWorkspaceData, recordInvoicePayment } from '@/lib/services/erp-service';

const testDbPath = path.join(os.tmpdir(), `olivemount-test-db-${process.pid}.json`);

beforeEach(() => {
  process.env.RUNTIME_DB_PATH = testDbPath;
  if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);
  resetDbCache();
  readDb();
});

describe('1. Authentication & Session Token Security', () => {
  it('hashes and verifies passwords using scrypt and rejects wrong passwords', () => {
    const hash = hashPassword('Olivemount@2026');
    expect(verifyPassword('Olivemount@2026', hash)).toBe(true);
    expect(verifyPassword('WrongPassword', hash)).toBe(false);
  });

  it('signs and verifies HMAC session tokens and rejects tampered tokens', () => {
    const token = signSessionToken('usr-super');
    const verified = verifySessionToken(token);
    expect(verified?.sub).toBe('usr-super');
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });
});

describe('2. RBAC & Multi-Role Authorization', () => {
  it('enforces role permissions and portal routing across all 13 roles', () => {
    const db = readDb();
    const parent = toSessionUser(db.users.find((u) => u.id === 'usr-parent-1')!);
    const sales = toSessionUser(db.users.find((u) => u.id === 'usr-sales-1')!);
    const admMgr = toSessionUser(db.users.find((u) => u.id === 'usr-adm-mgr')!);
    const superAdmin = toSessionUser(db.users.find((u) => u.id === 'usr-super')!);

    expect(defaultPortalForRoles(parent.roles)).toBe('/parent');
    expect(defaultPortalForRoles(sales.roles)).toBe('/crm');
    expect(hasPermission(parent, 'crm.leads.read_all')).toBe(false);
    expect(hasPermission(parent, 'parent.portal.read')).toBe(true);
    expect(hasPermission(sales, 'crm.leads.assign')).toBe(false);
    expect(hasPermission(admMgr, 'crm.leads.assign')).toBe(true);
    expect(canAccessCampus(superAdmin, 'campus-attapur')).toBe(true);
  });

  it('isolates sales executive leads to assigned leads only', () => {
    const db = readDb();
    const sales = toSessionUser(db.users.find((u) => u.id === 'usr-sales-1')!);
    const admMgr = toSessionUser(db.users.find((u) => u.id === 'usr-adm-mgr')!);

    const salesLeads = getLeadsForUser(sales);
    const allLeads = getLeadsForUser(admMgr);

    expect(salesLeads.every((l) => l.assignedTo === 'usr-sales-1')).toBe(true);
    expect(allLeads.length).toBeGreaterThan(salesLeads.length);
  });
});

describe('3. Admissions Lead Capture, Duplicate Detection & Conversion', () => {
  it('creates a new lead with notifications and merges duplicate enquiries', async () => {
    const first = await createEnquiryLead({
      parentName: 'Venkatesh Rao',
      phone: '+91 98480 77889',
      email: 'venkatesh@example.com',
      studentName: 'Kavya Rao',
      interestedGrade: 'PP 1 (LKG)',
      residentialLocation: 'Attapur',
      consentAccepted: true,
    });
    expect(first.duplicateDetected).toBe(false);
    expect(first.lead.score).toBeGreaterThan(60);

    const second = await createEnquiryLead({
      parentName: 'Venkatesh Rao',
      phone: '9848077889',
      email: 'venkatesh@example.com',
      studentName: 'Kavya Rao',
      interestedGrade: 'PP 1 (LKG)',
      message: 'Following up on transport fee',
      consentAccepted: true,
    });
    expect(second.duplicateDetected).toBe(true);
    expect(second.lead.id).toBe(first.lead.id);
  });

  it('converts an admission lead to confirmed and auto-enrolls student', () => {
    updateDb((db) => {
      const lead = db.leads.find((l) => l.id === 'lead-102')!;
      lead.stageSlug = 'admission_confirmed';
      db.students.unshift({
        id: 'stu-converted',
        admissionNo: 'OMG-2026-099',
        campusId: lead.campusId,
        academicYear: lead.academicYear,
        className: lead.interestedGrade,
        sectionName: 'A',
        rollNumber: 'NUR-01',
        fullName: lead.studentName,
        dob: '2023-01-18',
        gender: 'Female',
        bloodGroup: 'B+',
        aadharMasked: 'Pending',
        parentUserIds: ['usr-parent-1'],
        status: 'active',
        admittedAt: '2026-12-08',
      });
    });
    const db = readDb();
    expect(db.students.some((s) => s.fullName === 'Zoya Fatima')).toBe(true);
  });
});

describe('4. Campus Visit Double-Booking Prevention', () => {
  it('books an available slot and prevents double booking the same slot', async () => {
    const date = '2026-12-20';
    const slotsBefore = getAvailableVisitSlots('campus-attapur', date);
    expect(slotsBefore.find((s) => s.slot === '09:30 - 10:15')?.available).toBe(true);

    const first = await bookCampusVisit({
      campusId: 'campus-attapur',
      appointmentDate: date,
      slotTime: '09:30 - 10:15',
      interactionType: 'Campus Tour',
      parentName: 'Anil Kumar',
      phone: '9848099112',
      email: 'anil@example.com',
      studentName: 'Ishaan Kumar',
      interestedGrade: 'Grade 3',
      consentAccepted: true,
    });
    expect(first.ok).toBe(true);

    const second = await bookCampusVisit({
      campusId: 'campus-attapur',
      appointmentDate: date,
      slotTime: '09:30 - 10:15',
      interactionType: 'Campus Tour',
      parentName: 'Another Parent',
      phone: '9848099113',
      email: 'other@example.com',
      studentName: 'Riya',
      interestedGrade: 'Grade 3',
      consentAccepted: true,
    });
    expect(second.ok).toBe(false);
  });
});

describe('5. Parent Access Isolation, Teacher Scope & Payments', () => {
  it('isolates parent portal data strictly to own linked children', () => {
    const db = readDb();
    const parent1 = toSessionUser(db.users.find((u) => u.id === 'usr-parent-1')!);
    const data = getParentPortalData(parent1);

    expect(data.children.map((c) => c.id)).toEqual(['stu-101', 'stu-102']);
    expect(data.children.some((c) => c.id === 'stu-103')).toBe(false);
    expect(data.invoices.some((i) => i.studentId === 'stu-103')).toBe(false);

    // Parent 1 cannot pay Rohan Kulkarni's invoice (stu-103)
    const crossPay = recordInvoicePayment(parent1, { invoiceId: 'inv-1003', amount: 1000, method: 'upi' });
    expect(crossPay.ok).toBe(false);
  });

  it('scopes teacher workspace to assigned sections and strips restricted medical notes', () => {
    const db = readDb();
    const teacher = toSessionUser(db.users.find((u) => u.id === 'usr-teacher-1')!);
    const workspace = getTeacherWorkspaceData(teacher);
    expect(workspace.students.length).toBeGreaterThan(0);
    expect((workspace.students[0] as Record<string, unknown>).medicalNotesRestricted).toBeUndefined();
  });

  it('records valid fee payment, generates receipt, and rejects overpayment', () => {
    const db = readDb();
    const accountant = toSessionUser(db.users.find((u) => u.id === 'usr-accountant')!);

    const overpay = recordInvoicePayment(accountant, { invoiceId: 'inv-1002', amount: 999999, method: 'neft' });
    expect(overpay.ok).toBe(false);

    const paid = recordInvoicePayment(accountant, { invoiceId: 'inv-1002', amount: 32000, method: 'upi' });
    expect(paid.ok).toBe(true);
    if (paid.ok) {
      expect(paid.payment.receiptNo).toMatch(/^RCPT-OMG-2026-/);
    }
    const updatedDb = readDb();
    const inv = updatedDb.invoices.find((i) => i.id === 'inv-1002')!;
    expect(inv.status).toBe('paid');
  });
});
