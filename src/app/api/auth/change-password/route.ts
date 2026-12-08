import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth/server';
import { hashPassword, verifyPassword } from '@/lib/auth/session';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    currentPassword?: string;
    newPassword?: string;
    targetUserId?: string;
  } | null;

  const newPassword = body?.newPassword || '';
  if (newPassword.length < 8) {
    return NextResponse.json({ ok: false, error: 'New password must be at least 8 characters.' }, { status: 400 });
  }

  const isSuperAdmin = session.roles.some((r) => ['super_admin', 'school_admin'].includes(r));
  const targetId = body?.targetUserId && isSuperAdmin ? body.targetUserId : session.id;

  const db = readDb();
  const targetUser = db.users.find((u) => u.id === targetId);
  if (!targetUser) {
    return NextResponse.json({ ok: false, error: 'User not found' }, { status: 404 });
  }

  if (targetId === session.id && !body?.targetUserId) {
    if (!body?.currentPassword || !targetUser.passwordHash || !verifyPassword(body.currentPassword, targetUser.passwordHash)) {
      return NextResponse.json({ ok: false, error: 'Current password is incorrect.' }, { status: 400 });
    }
  }

  const newHash = hashPassword(newPassword);
  updateDb((state) => {
    const u = state.users.find((x) => x.id === targetId);
    if (u) {
      u.passwordHash = newHash;
      appendAudit(
        state,
        session.id,
        session.fullName,
        'PASSWORD_UPDATED',
        'user',
        u.id,
        targetId === session.id ? 'Updated own account password' : `Admin reset password for ${u.email}`
      );
    }
  });

  return NextResponse.json({ ok: true, message: `Password updated for ${targetUser.fullName}.` });
}
