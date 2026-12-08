import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth/server';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { getParentChildren, getParentPortalData } from '@/lib/services/erp-service';
import { parentRequestSchema } from '@/lib/validators/schemas';

export async function GET() {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  if (!user.roles.some((r) => ['parent', 'super_admin', 'school_admin'].includes(r))) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }
  const data = getParentPortalData(user);
  return NextResponse.json({ ok: true, data });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  if (!user.roles.some((r) => ['parent', 'super_admin'].includes(r))) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const parsed = parentRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  // Strict child ownership verification
  const ownChildren = getParentChildren(user);
  const child = ownChildren.find((c) => c.id === parsed.data.studentId);
  if (!child) {
    return NextResponse.json({ ok: false, error: 'Forbidden: you can only submit requests for your own children' }, { status: 403 });
  }

  const created = {
    id: `req-${Date.now()}`,
    parentUserId: user.id,
    parentName: user.fullName,
    studentId: child.id,
    studentName: child.fullName,
    kind: parsed.data.kind,
    subject: parsed.data.subject,
    details: parsed.data.details,
    dateRangeOrSlot: parsed.data.dateRangeOrSlot,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };

  updateDb((db) => {
    db.parentRequests.unshift(created);
    db.notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: 'usr-teacher-1',
      title: `Parent Request (${created.kind}): ${child.fullName}`,
      body: `${user.fullName}: ${created.subject}`,
      link: '/teacher',
      isRead: false,
      createdAt: created.createdAt,
    });
    appendAudit(db, user.id, user.fullName, 'PARENT_REQUEST_CREATED', 'parent_request', created.id, `${created.kind} for ${child.fullName}`);
  });

  // Ensure readDb reflects update
  void readDb();
  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}
