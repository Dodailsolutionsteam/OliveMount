import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db/store';

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    ok: true,
    data: {
      settings: db.settings,
      campuses: db.campuses.filter((c) => c.isActive),
      faqs: db.faqs.filter((f) => f.isPublished),
      testimonials: db.testimonials.filter((t) => t.isPublished),
    },
  });
}
