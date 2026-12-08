import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth/server';
import { readDb, updateDb } from '@/lib/db/store';

export async function GET() {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  const db = readDb();
  const items = db.notifications.filter((n) => n.userId === user.id || user.roles.includes('super_admin'));
  return NextResponse.json({ ok: true, data: items });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  updateDb((db) => {
    for (const n of db.notifications) {
      if (n.userId === user.id && (!body?.id || n.id === body.id)) {
        n.isRead = true;
      }
    }
  });
  return NextResponse.json({ ok: true });
}
