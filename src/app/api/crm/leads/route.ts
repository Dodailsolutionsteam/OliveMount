import { NextRequest, NextResponse } from 'next/server';
import { hasPermission } from '@/lib/auth/rbac';
import { getCurrentSession, requirePermission } from '@/lib/auth/server';
import { readDb } from '@/lib/db/store';
import { createEnquiryLead, getLeadsForUser } from '@/lib/services/crm-service';
import { enquiryCreateSchema } from '@/lib/validators/schemas';

export async function GET(req: NextRequest) {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  if (!hasPermission(user, 'crm.leads.read_all') && !hasPermission(user, 'crm.leads.read_assigned')) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const stage = req.nextUrl.searchParams.get('stage') || '';
  const source = req.nextUrl.searchParams.get('source') || '';
  const q = (req.nextUrl.searchParams.get('q') || '').trim().toLowerCase();

  let leads = getLeadsForUser(user);
  if (stage) leads = leads.filter((l) => l.stageSlug === stage);
  if (source) leads = leads.filter((l) => l.sourceCode === source);
  if (q) {
    leads = leads.filter(
      (l) =>
        l.studentName.toLowerCase().includes(q) ||
        l.parentName.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.leadCode.toLowerCase().includes(q)
    );
  }

  const db = readDb();
  const salesTeam = db.users
    .filter((u) => u.roles.some((r) => ['sales_executive', 'counsellor', 'admissions_manager'].includes(r)))
    .map((u) => ({ id: u.id, fullName: u.fullName, roles: u.roles }));

  return NextResponse.json({
    ok: true,
    data: {
      leads,
      stages: db.pipelineStages,
      activities: db.leadActivities.slice(0, 100),
      salesTeam,
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission('crm.leads.create');
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }
  const parsed = enquiryCreateSchema.safeParse({ ...(body as Record<string, unknown>), consentAccepted: true });
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await createEnquiryLead(parsed.data, auth.user);
  return NextResponse.json({ ok: true, data: result }, { status: 201 });
}
