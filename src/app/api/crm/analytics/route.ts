import { NextResponse } from 'next/server';
import { hasPermission } from '@/lib/auth/rbac';
import { getCurrentSession } from '@/lib/auth/server';
import { computeCrmAnalytics, getLeadsForUser } from '@/lib/services/crm-service';

export async function GET() {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  if (!hasPermission(user, 'crm.leads.read_all') && !hasPermission(user, 'crm.leads.read_assigned')) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const leads = getLeadsForUser(user);
  const analytics = computeCrmAnalytics(leads);
  return NextResponse.json({ ok: true, data: analytics });
}
