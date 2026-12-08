import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db/store';
import { canAccessCampus, hasAnyRole, hasPermission } from './rbac';
import { readSessionUserId, toSessionUser } from './session';
import { PermissionCode, RoleCode, SessionUser } from '@/lib/types';

export async function getCurrentSession(): Promise<SessionUser | null> {
  const userId = await readSessionUserId();
  if (!userId) return null;
  const db = readDb();
  const profile = db.users.find((u) => u.id === userId && u.isActive);
  if (!profile) return null;
  return toSessionUser(profile);
}

export async function requirePermission(perm: PermissionCode, campusId?: string): Promise<
  { ok: true; user: SessionUser } | { ok: false; response: NextResponse }
> {
  const user = await getCurrentSession();
  if (!user) {
    return { ok: false, response: NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 }) };
  }
  if (!hasPermission(user, perm)) {
    return { ok: false, response: NextResponse.json({ ok: false, error: `Forbidden: missing permission ${perm}` }, { status: 403 }) };
  }
  if (campusId && !canAccessCampus(user, campusId)) {
    return { ok: false, response: NextResponse.json({ ok: false, error: 'Forbidden: campus access denied' }, { status: 403 }) };
  }
  return { ok: true, user };
}

export async function requireRole(roles: RoleCode[]): Promise<
  { ok: true; user: SessionUser } | { ok: false; response: NextResponse }
> {
  const user = await getCurrentSession();
  if (!user) {
    return { ok: false, response: NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 }) };
  }
  if (!hasAnyRole(user, roles)) {
    return { ok: false, response: NextResponse.json({ ok: false, error: 'Forbidden: role unauthorized' }, { status: 403 }) };
  }
  return { ok: true, user };
}
