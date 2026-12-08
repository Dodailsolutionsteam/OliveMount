import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { bookCampusVisit, getAvailableVisitSlots } from '@/lib/services/crm-service';
import { visitBookingSchema } from '@/lib/validators/schemas';

export async function GET(req: NextRequest) {
  const campusId = req.nextUrl.searchParams.get('campusId') || 'campus-attapur';
  const date = req.nextUrl.searchParams.get('date') || new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const slots = getAvailableVisitSlots(campusId, date);
  return NextResponse.json({ ok: true, data: { campusId, date, slots } });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rl = checkRateLimit(`visit:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please wait a minute.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = visitBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const res = await bookCampusVisit(parsed.data);
  if (!res.ok) {
    return NextResponse.json({ ok: false, error: res.error }, { status: 409 });
  }
  return NextResponse.json({ ok: true, data: res.visit }, { status: 201 });
}
