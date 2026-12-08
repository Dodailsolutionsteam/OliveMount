import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { updateDb } from '@/lib/db/store';
import { checkRateLimit } from '@/lib/security/rate-limit';

const careerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().min(10).max(16),
  roleApplied: z.string().trim().min(2).max(100),
  qualification: z.string().trim().min(2).max(120),
  experienceYears: z.coerce.number().min(0).max(50).default(0),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  if (!checkRateLimit(`career:${ip}`, 10, 60_000).allowed) {
    return NextResponse.json({ ok: false, error: 'Rate limit exceeded' }, { status: 429 });
  }
  try {
    const parsed = careerSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid application' }, { status: 400 });
    }
    const item = {
      id: `car-${Date.now()}`,
      ...parsed.data,
      status: 'received' as const,
      createdAt: new Date().toISOString(),
    };
    updateDb((db) => {
      db.careers.unshift(item);
    });
    return NextResponse.json({ ok: true, data: item }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }
}
