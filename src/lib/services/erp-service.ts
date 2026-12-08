import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { FeePayment, SessionUser, Student } from '@/lib/types';

export function getParentChildren(user: SessionUser): Student[] {
  const db = readDb();
  if (user.roles.includes('super_admin') || user.roles.includes('school_admin')) {
    return db.students;
  }
  return db.students.filter((s) => s.parentUserIds.includes(user.id));
}

export function getParentPortalData(user: SessionUser) {
  const db = readDb();
  const children = getParentChildren(user);
  const childIds = new Set(children.map((c) => c.id));
  const classPairs = new Set(children.map((c) => `${c.className}::${c.sectionName}`));

  return {
    children,
    attendance: db.attendance.filter((a) => childIds.has(a.studentId)),
    homework: db.homework.filter((h) => classPairs.has(`${h.className}::${h.sectionName}`)),
    marks: db.marks.filter((m) => m.published && childIds.has(m.studentId)),
    timetables: db.timetables.filter((t) => classPairs.has(`${t.className}::${t.sectionName}`)),
    invoices: db.invoices.filter((i) => i.studentId && childIds.has(i.studentId)),
    payments: db.payments.filter((p) => p.studentId && childIds.has(p.studentId)),
    requests: db.parentRequests.filter((r) => r.parentUserId === user.id || childIds.has(r.studentId)),
    notifications: db.notifications.filter((n) => n.userId === user.id),
    announcements: db.blogs.slice(0, 4),
  };
}

export function getTeacherAssignedSections(user: SessionUser): string[] {
  // Teacher Ansha Hiba K M is allocated to Grade 5-A & Grade 2-B; Admins see all
  if (user.roles.includes('super_admin') || user.roles.includes('school_admin') || user.roles.includes('principal')) {
    const db = readDb();
    return [...new Set(db.students.map((s) => `${s.className}::${s.sectionName}`))];
  }
  return ['Grade 5::A', 'Grade 2::B'];
}

export function getTeacherWorkspaceData(user: SessionUser) {
  const db = readDb();
  const assigned = new Set(getTeacherAssignedSections(user));
  const students = db.students.filter((s) => assigned.has(`${s.className}::${s.sectionName}`));
  const studentIds = new Set(students.map((s) => s.id));

  return {
    assignedSections: [...assigned].map((key) => {
      const [className, sectionName] = key.split('::');
      return { className, sectionName };
    }),
    students: students.map(({ medicalNotesRestricted: _hidden, ...safe }) => safe),
    attendance: db.attendance.filter((a) => studentIds.has(a.studentId)),
    homework: db.homework.filter((h) => assigned.has(`${h.className}::${h.sectionName}`)),
    marks: db.marks.filter((m) => studentIds.has(m.studentId)),
    timetables: db.timetables.filter((t) => assigned.has(`${t.className}::${t.sectionName}`)),
    parentRequests: db.parentRequests.filter((r) => studentIds.has(r.studentId)),
  };
}

export function recordInvoicePayment(
  user: SessionUser,
  input: { invoiceId: string; amount: number; method: FeePayment['method']; referenceNo?: string }
): { ok: true; payment: FeePayment } | { ok: false; error: string } {
  let created: FeePayment | null = null;
  let errorMsg = '';

  updateDb((db) => {
    const invoice = db.invoices.find((i) => i.id === input.invoiceId);
    if (!invoice) {
      errorMsg = 'Invoice not found';
      return;
    }
    // Parent may only pay their own child's invoice
    if (user.roles.includes('parent') && !user.roles.includes('super_admin') && !user.roles.includes('accountant')) {
      const childIds = new Set(db.students.filter((s) => s.parentUserIds.includes(user.id)).map((s) => s.id));
      if (!invoice.studentId || !childIds.has(invoice.studentId)) {
        errorMsg = 'Forbidden: cannot pay invoice for another family';
        return;
      }
    }
    const remaining = Math.max(0, invoice.totalAmount - invoice.paidAmount);
    if (input.amount > remaining) {
      errorMsg = `Payment exceeds outstanding balance of INR ${remaining}`;
      return;
    }

    const now = new Date().toISOString();
    const payment: FeePayment = {
      id: `pay-${Date.now()}`,
      receiptNo: `RCPT-OMG-2026-${db.payments.length + 5001}`,
      invoiceId: invoice.id,
      studentId: invoice.studentId,
      studentName: invoice.studentName,
      amount: input.amount,
      method: input.method,
      referenceNo: input.referenceNo || `TXN-${Date.now()}`,
      status: 'succeeded',
      collectedBy: user.fullName,
      paidAt: now,
    };

    invoice.paidAmount += input.amount;
    invoice.status = invoice.paidAmount >= invoice.totalAmount ? 'paid' : 'partial';
    db.payments.unshift(payment);
    appendAudit(db, user.id, user.fullName, 'FEE_PAYMENT_RECORDED', 'payment', payment.id, `Recorded INR ${input.amount} (${payment.receiptNo}) on ${invoice.invoiceNo}`);
    created = payment;
  });

  if (errorMsg || !created) return { ok: false, error: errorMsg || 'Payment failed' };
  return { ok: true, payment: created };
}
