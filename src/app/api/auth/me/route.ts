import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth/server';

export async function GET() {
  const user = await getCurrentSession();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Not authenticated' }, { status: 401 });
  }
  return NextResponse.json({ ok: true, data: user });
}
