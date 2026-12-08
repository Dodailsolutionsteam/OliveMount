import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth/server';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';

export async function GET() {
  const auth = await requirePermission('visits.read');
  if (!auth.ok) return auth.response;
  const db = readDb();
  return NextResponse.json({ ok: true, data: db.visits });
}

const patchVisitSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['confirmed', 'rescheduled', 'completed', 'cancelled', 'no_show']),
  feedback: z.string().max(1000).optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requirePermission('visits.manage');
  if (!auth.ok) return auth.response;

  const parsed = patchVisitSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid visit update' }, { status: 400 });
  }

  let found = false;
  updateDb((db) => {
    const visit = db.visits.find((v) => v.id === parsed.data.id);
    if (!visit) return;
    found = true;
    visit.status = parsed.data.status;
    if (parsed.data.feedback !== undefined) visit.feedback = parsed.data.feedback;
    if (parsed.data.status === 'completed' && visit.leadId) {
      const lead = db.leads.find((l) => l.id === visit.leadId);
      if (lead) lead.stageSlug = 'campus_visit_completed';
    }
    appendAudit(db, auth.user.id, auth.user.fullName, 'VISIT_UPDATED', 'appointment', visit.id, `Visit status -> ${visit.status}`);
  });

  if (!found) return NextResponse.json({ ok: false, error: 'Visit not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
