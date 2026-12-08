import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth/server';
import { clearSessionCookie } from '@/lib/auth/session';
import { appendAudit, updateDb } from '@/lib/db/store';

export async function POST() {
  const user = await getCurrentSession();
  if (user) {
    updateDb((db) => {
      appendAudit(db, user.id, user.fullName, 'USER_LOGOUT', 'auth', user.id, 'User signed out');
    });
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
