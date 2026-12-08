import { NextRequest, NextResponse } from 'next/server';
import { defaultPortalForRoles } from '@/lib/auth/rbac';
import { attachSessionCookie, toSessionUser, verifyPassword } from '@/lib/auth/session';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { loginSchema } from '@/lib/validators/schemas';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  if (!checkRateLimit(`login:${ip}`, 20, 60_000).allowed) {
    return NextResponse.json({ ok: false, error: 'Too many login attempts. Try again shortly.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Valid email and password required' }, { status: 400 });
  }

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase() && u.isActive);
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json({ ok: false, error: 'Invalid email or password' }, { status: 401 });
  }

  const sessionUser = toSessionUser(user);
  const redirectTo = defaultPortalForRoles(sessionUser.roles);

  updateDb((d) => {
    appendAudit(d, user.id, user.fullName, 'USER_LOGIN', 'auth', user.id, `Signed in (${user.roles.join(', ')})`);
  });

  const res = NextResponse.json({ ok: true, data: { user: sessionUser, redirectTo } });
  attachSessionCookie(res, user.id);
  return res;
}
