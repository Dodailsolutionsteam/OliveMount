import { NextRequest, NextResponse } from 'next/server';
import { readDb } from '@/lib/db/store';

export async function GET(req: NextRequest) {
  const year = req.nextUrl.searchParams.get('year') || '';
  const grade = req.nextUrl.searchParams.get('grade') || '';
  const q = (req.nextUrl.searchParams.get('q') || '').trim().toLowerCase();
  const db = readDb();

  const matches = db.transferCertificates.filter((tc) => {
    if (year && tc.academicYear !== year) return false;
    if (grade && tc.grade !== grade) return false;
    if (q && !tc.studentName.toLowerCase().includes(q) && !tc.tcNumber.toLowerCase().includes(q)) return false;
    return true;
  });

  return NextResponse.json({ ok: true, data: matches });
}
