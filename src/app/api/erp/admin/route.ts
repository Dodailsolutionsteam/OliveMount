import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession, requirePermission } from '@/lib/auth/server';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { globalSettingsUpdateSchema } from '@/lib/validators/schemas';

export async function GET() {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });

  const allowed = user.roles.some((r) =>
    ['super_admin', 'school_admin', 'principal', 'manager', 'hr_manager', 'content_editor'].includes(r)
  );
  if (!allowed) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  const db = readDb();
  return NextResponse.json({
    ok: true,
    data: {
      settings: db.settings,
      campuses: db.campuses,
      users: db.users.map(({ passwordHash: _pw, ...safe }) => safe),
      students: db.students,
      careers: db.careers,
      auditLogs: user.permissions.includes('admin.audit.read') ? db.auditLogs.slice(0, 60) : [],
      messageLogs: db.messageLogs.slice(0, 40),
    },
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requirePermission('admin.settings.manage');
  if (!auth.ok) return auth.response;

  const parsed = globalSettingsUpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid settings' }, { status: 400 });
  }

  let updated = readDb().settings;
  updateDb((db) => {
    db.settings = { ...db.settings, ...parsed.data };
    updated = db.settings;
    appendAudit(db, auth.user.id, auth.user.fullName, 'SETTINGS_UPDATED', 'system_settings', 'global', 'Updated global school configuration');
  });

  return NextResponse.json({ ok: true, data: updated });
}
