import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentSession } from '@/lib/auth/server';
import { listChatSessions, performStaffChatAction } from '@/lib/services/chat-service';

const STAFF_ROLES = new Set([
  'super_admin',
  'school_admin',
  'principal',
  'manager',
  'admissions_manager',
  'counselor',
  'teacher',
  'content_editor',
  'hr_manager',
  'finance_officer',
]);

function isStaffUser(roles: string[]): boolean {
  return roles.some((r) => STAFF_ROLES.has(r));
}

const StaffChatActionSchema = z.object({
  sessionId: z.string().trim().min(3).max(120),
  action: z.enum(['takeover', 'reply', 'release_to_bot', 'close']),
  message: z.string().trim().max(1000).optional(),
});

export async function GET() {
  const user = await getCurrentSession();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  }
  if (!isStaffUser(user.roles)) {
    return NextResponse.json({ ok: false, error: 'Staff access required' }, { status: 403 });
  }

  return NextResponse.json({ ok: true, sessions: listChatSessions() });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentSession();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  }
  if (!isStaffUser(user.roles)) {
    return NextResponse.json({ ok: false, error: 'Staff access required' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = StaffChatActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid chat action payload' }, { status: 400 });
  }

  if (parsed.data.action === 'reply' && !parsed.data.message?.trim()) {
    return NextResponse.json({ ok: false, error: 'Reply message is required' }, { status: 400 });
  }

  const session = await performStaffChatAction(user, parsed.data);
  if (!session) {
    return NextResponse.json({ ok: false, error: 'Chat session not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, session });
}
