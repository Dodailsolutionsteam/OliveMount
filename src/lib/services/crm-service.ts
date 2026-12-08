import { appendAudit, DatabaseState, readDb, updateDb } from '@/lib/db/store';
import { dispatchNotification } from '@/lib/integrations';
import { CampusVisit, Lead, SessionUser } from '@/lib/types';

export const STANDARD_VISIT_SLOTS = [
  '09:30 - 10:15',
  '10:30 - 11:15',
  '11:30 - 12:15',
  '14:00 - 14:45',
  '15:00 - 15:45',
];

function normalizePhone10(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export function computeLeadScore(input: {
  sourceCode?: string;
  email?: string;
  studentDob?: string;
  residentialLocation?: string;
  message?: string;
}): number {
  let score = 50;
  if (input.email) score += 10;
  if (input.studentDob) score += 10;
  if (/attapur|hyderguda|upperpally|rajendra/i.test(input.residentialLocation || '')) score += 12;
  if (input.sourceCode === 'campus_visit' || input.sourceCode === 'referral') score += 15;
  if ((input.message || '').length > 20) score += 5;
  return Math.min(100, score);
}

export function findDuplicateLead(db: DatabaseState, phone: string, email: string, studentName: string): Lead | undefined {
  const p10 = normalizePhone10(phone);
  const em = email.trim().toLowerCase();
  const st = studentName.trim().toLowerCase();
  return db.leads.find((l) => {
    const samePhone = normalizePhone10(l.phone) === p10;
    const sameEmail = em && l.email.toLowerCase() === em;
    const sameStudent = l.studentName.trim().toLowerCase() === st;
    return (samePhone && sameStudent) || (sameEmail && sameStudent);
  });
}

export async function createEnquiryLead(payload: {
  parentName: string;
  phone: string;
  whatsapp?: string;
  email: string;
  studentName: string;
  studentDob?: string;
  gender?: string;
  currentSchool?: string;
  previousGrade?: string;
  interestedGrade: string;
  academicYear?: string;
  campusId?: string;
  residentialLocation?: string;
  preferredContactTime?: string;
  sourceCode?: string;
  message?: string;
  landingPage?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  consentAccepted: boolean;
}, actor?: SessionUser) {
  const now = new Date().toISOString();
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString();
  let duplicateDetected = false;
  let resultLead!: Lead;

  updateDb((db) => {
    const existing = findDuplicateLead(db, payload.phone, payload.email, payload.studentName);
    if (existing) {
      duplicateDetected = true;
      existing.updatedAt = now;
      if (payload.message) {
        existing.message = `${existing.message ? `${existing.message} | ` : ''}[Repeat enquiry]: ${payload.message}`;
      }
      db.leadActivities.unshift({
        id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        leadId: existing.id,
        actorId: actor?.id || 'public-web',
        actorName: actor?.fullName || payload.parentName,
        activityType: 'repeat_enquiry',
        summary: `Duplicate enquiry merged from ${payload.sourceCode || 'website_enquiry'} (${payload.interestedGrade}).`,
        createdAt: now,
      });
      if (existing.assignedTo) {
        db.notifications.unshift({
          id: `notif_${Date.now()}`,
          userId: existing.assignedTo,
          title: `Repeat Enquiry: ${existing.studentName}`,
          body: `${existing.parentName} submitted another enquiry on ${payload.landingPage || '/'}.`,
          link: '/crm',
          isRead: false,
          createdAt: now,
        });
      }
      resultLead = existing;
      return;
    }

    const seq = db.leads.length + 101;
    const lead: Lead = {
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      leadCode: `ENQ-2026-0${seq}`,
      campusId: payload.campusId || 'campus-attapur',
      academicYear: payload.academicYear || db.settings.academicYear,
      sourceCode: payload.sourceCode || 'website_enquiry',
      campaignName: payload.utmCampaign,
      stageSlug: 'new_enquiry',
      parentName: payload.parentName,
      phone: payload.phone,
      whatsapp: payload.whatsapp || payload.phone,
      email: payload.email,
      studentName: payload.studentName,
      studentDob: payload.studentDob,
      gender: payload.gender,
      currentSchool: payload.currentSchool,
      previousGrade: payload.previousGrade,
      interestedGrade: payload.interestedGrade,
      residentialLocation: payload.residentialLocation,
      preferredContactTime: payload.preferredContactTime,
      message: payload.message,
      landingPage: payload.landingPage || '/',
      utmSource: payload.utmSource,
      utmMedium: payload.utmMedium,
      utmCampaign: payload.utmCampaign,
      assignedTo: actor?.roles.includes('sales_executive') ? actor.id : null,
      priority: payload.sourceCode === 'campus_visit' ? 'high' : 'medium',
      score: computeLeadScore(payload),
      nextFollowupAt: tomorrow,
      consentAccepted: payload.consentAccepted,
      consentAt: now,
      createdAt: now,
      updatedAt: now,
    };
    db.leads.unshift(lead);
    db.leadActivities.unshift({
      id: `act_${Date.now()}`,
      leadId: lead.id,
      actorId: actor?.id || 'public-web',
      actorName: actor?.fullName || 'Admissions Capture',
      activityType: 'note',
      summary: `New lead captured via ${lead.sourceCode} for ${lead.interestedGrade}.`,
      createdAt: now,
    });
    db.notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: 'usr-adm-mgr',
      title: `New Enquiry: ${lead.studentName} (${lead.interestedGrade})`,
      body: `Parent ${lead.parentName} (${lead.phone}) submitted enquiry from ${lead.landingPage}.`,
      link: '/crm',
      isRead: false,
      createdAt: now,
    });
    appendAudit(db, actor?.id || 'public', actor?.fullName || payload.parentName, 'LEAD_CREATED', 'lead', lead.id, `Lead ${lead.leadCode} created for ${lead.studentName}`);
    resultLead = lead;
  });

  const emailLog = await dispatchNotification({
    channel: 'email',
    recipient: resultLead.email,
    templateCode: 'ENQUIRY_ACK',
    subject: `Admission Enquiry Received — Olivemount Global School (${resultLead.leadCode})`,
    body: `Dear ${resultLead.parentName}, thank you for enquiring for ${resultLead.studentName} (${resultLead.interestedGrade}). Reference: ${resultLead.leadCode}. Our counsellor will contact you shortly.`,
  });
  const waLog = await dispatchNotification({
    channel: 'whatsapp',
    recipient: resultLead.whatsapp || resultLead.phone,
    templateCode: 'ENQUIRY_ACK_WA',
    body: `Namaste ${resultLead.parentName}! Thank you for contacting Olivemount Global School, Attapur regarding ${resultLead.studentName} (${resultLead.interestedGrade}). Ref: ${resultLead.leadCode}.`,
  });

  updateDb((db) => {
    db.messageLogs.unshift(emailLog, waLog);
  });

  return { lead: resultLead, duplicateDetected };
}

export function getAvailableVisitSlots(campusId: string, date: string, counsellorId = 'usr-counsellor-1') {
  const db = readDb();
  const booked = new Set(
    db.visits
      .filter(
        (v) =>
          v.campusId === campusId &&
          v.appointmentDate === date &&
          v.counsellorId === counsellorId &&
          v.status !== 'cancelled' &&
          v.status !== 'rescheduled'
      )
      .map((v) => v.slotTime)
  );
  return STANDARD_VISIT_SLOTS.map((slot) => ({
    slot,
    available: !booked.has(slot),
  }));
}

export async function bookCampusVisit(payload: {
  campusId: string;
  appointmentDate: string;
  slotTime: string;
  interactionType: CampusVisit['interactionType'];
  parentName: string;
  phone: string;
  email: string;
  studentName: string;
  interestedGrade: string;
  counsellorId?: string;
  consentAccepted: boolean;
}) {
  const counsellorId = payload.counsellorId || 'usr-counsellor-1';
  let createdVisit: CampusVisit | null = null;
  let conflict = false;

  updateDb((db) => {
    const taken = db.visits.some(
      (v) =>
        v.campusId === payload.campusId &&
        v.appointmentDate === payload.appointmentDate &&
        v.slotTime === payload.slotTime &&
        v.counsellorId === counsellorId &&
        v.status !== 'cancelled' &&
        v.status !== 'rescheduled'
    );
    if (taken) {
      conflict = true;
      return;
    }

    const counsellor = db.users.find((u) => u.id === counsellorId);
    const existingLead = findDuplicateLead(db, payload.phone, payload.email, payload.studentName);
    const now = new Date().toISOString();
    let leadId = existingLead?.id || null;

    if (existingLead) {
      existingLead.stageSlug = 'campus_visit_scheduled';
      existingLead.updatedAt = now;
    } else {
      const seq = db.leads.length + 101;
      const newLead: Lead = {
        id: `lead-${Date.now()}`,
        leadCode: `ENQ-2026-0${seq}`,
        campusId: payload.campusId,
        academicYear: db.settings.academicYear,
        sourceCode: 'campus_visit',
        stageSlug: 'campus_visit_scheduled',
        parentName: payload.parentName,
        phone: payload.phone,
        whatsapp: payload.phone,
        email: payload.email,
        studentName: payload.studentName,
        interestedGrade: payload.interestedGrade,
        assignedTo: counsellorId,
        priority: 'high',
        score: 85,
        nextFollowupAt: `${payload.appointmentDate}T09:00:00.000Z`,
        consentAccepted: payload.consentAccepted,
        consentAt: now,
        createdAt: now,
        updatedAt: now,
      };
      db.leads.unshift(newLead);
      leadId = newLead.id;
    }

    const visit: CampusVisit = {
      id: `visit-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      leadId,
      campusId: payload.campusId,
      counsellorId,
      counsellorName: counsellor?.fullName || 'Himanshi Agarwal',
      parentName: payload.parentName,
      phone: payload.phone,
      email: payload.email,
      studentName: payload.studentName,
      interestedGrade: payload.interestedGrade,
      appointmentDate: payload.appointmentDate,
      slotTime: payload.slotTime,
      interactionType: payload.interactionType,
      status: 'confirmed',
      createdAt: now,
    };
    db.visits.unshift(visit);
    db.notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: counsellorId,
      title: `Campus Visit Booked: ${payload.studentName}`,
      body: `${payload.appointmentDate} (${payload.slotTime}) — ${payload.interactionType} with ${payload.parentName}.`,
      link: '/crm',
      isRead: false,
      createdAt: now,
    });
    appendAudit(db, 'public', payload.parentName, 'VISIT_BOOKED', 'appointment', visit.id, `Booked ${payload.appointmentDate} ${payload.slotTime}`);
    createdVisit = visit;
  });

  if (conflict || !createdVisit) {
    return { ok: false as const, error: 'Selected time slot is already booked. Please choose another slot.' };
  }

  const visitRef = createdVisit as CampusVisit;
  const waLog = await dispatchNotification({
    channel: 'whatsapp',
    recipient: visitRef.phone,
    templateCode: 'VISIT_CONFIRMED',
    body: `Confirmed: ${visitRef.interactionType} at Olivemount Global School Attapur on ${visitRef.appointmentDate} at ${visitRef.slotTime} for ${visitRef.studentName}.`,
  });
  updateDb((db) => {
    db.messageLogs.unshift(waLog);
  });

  return { ok: true as const, visit: visitRef };
}

export function getLeadsForUser(user: SessionUser): Lead[] {
  const db = readDb();
  if (user.permissions.includes('crm.leads.read_all')) {
    return db.leads.filter((l) => user.roles.includes('super_admin') || user.campusIds.includes(l.campusId));
  }
  return db.leads.filter((l) => l.assignedTo === user.id);
}

export function computeCrmAnalytics(leads: Lead[]) {
  const db = readDb();
  const nowMs = Date.now();
  const todayStr = new Date().toISOString().slice(0, 10);

  const byStage = db.pipelineStages.map((s) => ({
    slug: s.slug,
    name: s.name,
    color: s.color,
    count: leads.filter((l) => l.stageSlug === s.slug).length,
  }));

  const bySourceMap = new Map<string, number>();
  const byGradeMap = new Map<string, number>();
  for (const l of leads) {
    bySourceMap.set(l.sourceCode, (bySourceMap.get(l.sourceCode) || 0) + 1);
    byGradeMap.set(l.interestedGrade, (byGradeMap.get(l.interestedGrade) || 0) + 1);
  }

  const confirmedCount = leads.filter((l) => l.stageSlug === 'admission_confirmed').length;
  const visitedCount = leads.filter((l) =>
    ['campus_visit_scheduled', 'campus_visit_completed', 'application_sent', 'application_submitted', 'documents_pending', 'interaction_assessment', 'admission_approved', 'fee_payment_pending', 'admission_confirmed'].includes(l.stageSlug)
  ).length;
  const contactedCount = leads.filter((l) => l.stageSlug !== 'new_enquiry' && l.stageSlug !== 'contact_pending').length;

  const overdueFollowups = leads.filter(
    (l) => l.nextFollowupAt && new Date(l.nextFollowupAt).getTime() < nowMs && !['admission_confirmed', 'not_interested', 'lost_closed'].includes(l.stageSlug)
  ).length;
  const todayFollowups = leads.filter((l) => l.nextFollowupAt?.slice(0, 10) === todayStr).length;
  const unassignedCount = leads.filter((l) => !l.assignedTo).length;

  const admissionRevenue = db.payments
    .filter((p) => p.status === 'succeeded')
    .reduce((sum, p) => sum + p.amount, 0);

  return {
    totalEnquiries: leads.length,
    confirmedAdmissions: confirmedCount,
    contactRatePct: leads.length ? Math.round((contactedCount / leads.length) * 100) : 0,
    visitRatePct: leads.length ? Math.round((visitedCount / leads.length) * 100) : 0,
    conversionRatePct: leads.length ? Math.round((confirmedCount / leads.length) * 100) : 0,
    overdueFollowups,
    todayFollowups,
    unassignedCount,
    admissionRevenue,
    byStage,
    bySource: [...bySourceMap.entries()].map(([source, count]) => ({ source, count })),
    byGrade: [...byGradeMap.entries()].map(([grade, count]) => ({ grade, count })),
  };
}
