import { NextRequest, NextResponse } from 'next/server';
import { hasPermission } from '@/lib/auth/rbac';
import { getCurrentSession } from '@/lib/auth/server';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { leadUpdateSchema } from '@/lib/validators/schemas';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  if (!hasPermission(user, 'crm.leads.update') && !hasPermission(user, 'crm.leads.read_all')) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const dbCheck = readDb();
  const existing = dbCheck.leads.find((l) => l.id === id);
  if (!existing) return NextResponse.json({ ok: false, error: 'Lead not found' }, { status: 404 });

  if (!hasPermission(user, 'crm.leads.read_all') && existing.assignedTo !== user.id) {
    return NextResponse.json({ ok: false, error: 'Forbidden: lead is not assigned to you' }, { status: 403 });
  }
  if (parsed.data.assignedTo !== undefined && !hasPermission(user, 'crm.leads.assign')) {
    return NextResponse.json({ ok: false, error: 'Forbidden: missing crm.leads.assign permission' }, { status: 403 });
  }

  let updatedLead = existing;
  updateDb((db) => {
    const lead = db.leads.find((l) => l.id === id);
    if (!lead) return;
    const now = new Date().toISOString();

    if (parsed.data.stageSlug && parsed.data.stageSlug !== lead.stageSlug) {
      const oldStage = lead.stageSlug;
      lead.stageSlug = parsed.data.stageSlug;
      db.leadActivities.unshift({
        id: `act_${Date.now()}_1`,
        leadId: lead.id,
        actorId: user.id,
        actorName: user.fullName,
        activityType: 'stage_change',
        summary: `Stage changed from ${oldStage} to ${parsed.data.stageSlug}.`,
        createdAt: now,
      });

      // Auto-provision student & invoice when confirmed if not yet enrolled
      if (parsed.data.stageSlug === 'admission_confirmed') {
        const alreadyStudent = db.students.some(
          (s) => s.fullName.toLowerCase() === lead.studentName.toLowerCase() && s.className === lead.interestedGrade
        );
        if (!alreadyStudent) {
          db.students.unshift({
            id: `stu-${Date.now()}`,
            admissionNo: `OMG-2026-0${db.students.length + 10}`,
            campusId: lead.campusId,
            academicYear: lead.academicYear,
            className: lead.interestedGrade,
            sectionName: 'A',
            rollNumber: `NEW-${db.students.length + 1}`,
            fullName: lead.studentName,
            dob: lead.studentDob || '2018-05-01',
            gender: (lead.gender as 'Male' | 'Female' | 'Other') || 'Male',
            bloodGroup: 'O+',
            aadharMasked: 'Pending Verification',
            previousSchool: lead.currentSchool,
            parentUserIds: ['usr-parent-1'],
            status: 'active',
            admittedAt: now.slice(0, 10),
          });
        }
      }
    }

    if (parsed.data.assignedTo !== undefined && parsed.data.assignedTo !== lead.assignedTo) {
      lead.assignedTo = parsed.data.assignedTo;
      const assignee = db.users.find((u) => u.id === parsed.data.assignedTo);
      db.leadActivities.unshift({
        id: `act_${Date.now()}_2`,
        leadId: lead.id,
        actorId: user.id,
        actorName: user.fullName,
        activityType: 'assignment',
        summary: `Assigned lead to ${assignee?.fullName || 'Unassigned'}.`,
        createdAt: now,
      });
      if (parsed.data.assignedTo) {
        db.notifications.unshift({
          id: `notif_${Date.now()}`,
          userId: parsed.data.assignedTo,
          title: `Lead Assigned: ${lead.studentName}`,
          body: `${user.fullName} assigned ${lead.leadCode} (${lead.interestedGrade}) to you.`,
          link: '/crm',
          isRead: false,
          createdAt: now,
        });
      }
    }

    if (parsed.data.priority) lead.priority = parsed.data.priority;
    if (parsed.data.nextFollowupAt !== undefined) lead.nextFollowupAt = parsed.data.nextFollowupAt;
    if (parsed.data.lostReason !== undefined) lead.lostReason = parsed.data.lostReason;

    if (parsed.data.note) {
      db.leadActivities.unshift({
        id: `act_${Date.now()}_3`,
        leadId: lead.id,
        actorId: user.id,
        actorName: user.fullName,
        activityType: parsed.data.activityType || 'note',
        summary: parsed.data.note,
        createdAt: now,
      });
      if (parsed.data.activityType === 'call' || parsed.data.activityType === 'whatsapp') {
        lead.lastContactedAt = now;
      }
    }

    lead.updatedAt = now;
    appendAudit(db, user.id, user.fullName, 'LEAD_UPDATED', 'lead', lead.id, `Updated lead ${lead.leadCode}`);
    updatedLead = lead;
  });

  return NextResponse.json({ ok: true, data: updatedLead });
}
