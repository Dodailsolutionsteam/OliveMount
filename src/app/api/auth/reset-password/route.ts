import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/session';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { checkRateLimit } from '@/lib/security/rate-limit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rl = checkRateLimit(`reset:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many attempts. Please try again later.' }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as { email?: string; code?: string; newPassword?: string } | null;
  const email = (body?.email || '').trim().toLowerCase();
  const code = (body?.code || '').trim();
  const newPassword = body?.newPassword || '';

  if (!email || !code || newPassword.length < 8) {
    return NextResponse.json(
      { ok: false, error: 'Email, 6-digit reset code, and a new password (min 8 characters) are required.' },
      { status: 400 }
    );
  }

  const db = readDb();
  const token = (db.passwordResets || []).find(
    (r) =>
      r.email.toLowerCase() === email &&
      r.code === code &&
      !r.used &&
      new Date(r.expiresAt).getTime() > Date.now()
  );

  if (!token) {
    return NextResponse.json({ ok: false, error: 'Invalid or expired verification code.' }, { status: 400 });
  }

  const newHash = hashPassword(newPassword);
  updateDb((state) => {
    const user = state.users.find((u) => u.id === token.userId);
    if (user) {
      user.passwordHash = newHash;
      appendAudit(state, user.id, user.fullName, 'PASSWORD_RESET_COMPLETED', 'user', user.id, `Password reset completed for ${user.email}`);
    }
    const rec = (state.passwordResets || []).find((r) => r.id === token.id);
    if (rec) rec.used = true;
  });

  return NextResponse.json({ ok: true, message: 'Password updated successfully. You can now sign in with your new password.' });
}
