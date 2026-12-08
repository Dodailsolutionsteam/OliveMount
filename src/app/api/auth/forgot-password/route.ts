import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { dispatchNotification } from '@/lib/integrations';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rl = checkRateLimit(`forgot:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please try again shortly.' }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as { email?: string } | null;
  const email = (body?.email || '').trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ ok: false, error: 'Please enter your registered email address.' }, { status: 400 });
  }

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email && u.isActive);

  if (user) {
    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 15 * 60_000).toISOString();

    updateDb((state) => {
      if (!state.passwordResets) state.passwordResets = [];
      state.passwordResets = state.passwordResets.filter((r) => r.userId !== user.id && new Date(r.expiresAt).getTime() > Date.now());
      state.passwordResets.push({
        id: `rst_${Date.now()}`,
        userId: user.id,
        email: user.email,
        code,
        expiresAt,
        used: false,
      });
      appendAudit(state, user.id, user.fullName, 'PASSWORD_RESET_REQUESTED', 'user', user.id, `Password reset OTP generated for ${user.email}`);
    });

    await dispatchNotification({
      channel: 'email',
      recipient: user.email,
      templateCode: 'PASSWORD_RESET_OTP',
      subject: 'Olivemount Portal Password Reset Code',
      body: `Your Olivemount Portal password reset code is ${code} (valid for 15 minutes).`,
    });
  }

  return NextResponse.json({
    ok: true,
    message: 'If this email is registered, a 6-digit verification code has been dispatched to your email. Contact School Admin if you need immediate assistance.',
  });
}
