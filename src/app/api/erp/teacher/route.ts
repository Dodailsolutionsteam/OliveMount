import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth/server';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { getTeacherAssignedSections, getTeacherWorkspaceData } from '@/lib/services/erp-service';
import { attendanceBatchSchema, homeworkCreateSchema, marksEntrySchema } from '@/lib/validators/schemas';

export async function GET() {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  if (!user.roles.some((r) => ['teacher', 'principal', 'school_admin', 'super_admin', 'manager'].includes(r))) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ ok: true, data: getTeacherWorkspaceData(user) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
  if (!user.roles.some((r) => ['teacher', 'principal', 'school_admin', 'super_admin'].includes(r))) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as { action?: string; payload?: unknown } | null;
  if (!body?.action) {
    return NextResponse.json({ ok: false, error: 'Missing action' }, { status: 400 });
  }

  const assigned = new Set(getTeacherAssignedSections(user));

  if (body.action === 'mark_attendance') {
    const parsed = attendanceBatchSchema.safeParse(body.payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid attendance' }, { status: 400 });
    }
    const key = `${parsed.data.className}::${parsed.data.sectionName}`;
    if (!assigned.has(key)) {
      return NextResponse.json({ ok: false, error: `Forbidden: not assigned to ${key}` }, { status: 403 });
    }
    updateDb((db) => {
      for (const entry of parsed.data.entries) {
        const idx = db.attendance.findIndex((a) => a.studentId === entry.studentId && a.date === parsed.data.date);
        const record = {
          id: idx >= 0 ? db.attendance[idx].id : `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          studentId: entry.studentId,
          className: parsed.data.className,
          sectionName: parsed.data.sectionName,
          date: parsed.data.date,
          status: entry.status,
          markedBy: user.id,
          remarks: entry.remarks,
        };
        if (idx >= 0) db.attendance[idx] = record;
        else db.attendance.unshift(record);
      }
      appendAudit(db, user.id, user.fullName, 'ATTENDANCE_MARKED', 'attendance', key, `Marked ${parsed.data.entries.length} students on ${parsed.data.date}`);
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'create_homework') {
    const parsed = homeworkCreateSchema.safeParse(body.payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid homework' }, { status: 400 });
    }
    const key = `${parsed.data.className}::${parsed.data.sectionName}`;
    if (!assigned.has(key)) {
      return NextResponse.json({ ok: false, error: `Forbidden: not assigned to ${key}` }, { status: 403 });
    }
    const item = {
      id: `hw-${Date.now()}`,
      ...parsed.data,
      teacherId: user.id,
      teacherName: user.fullName,
      createdAt: new Date().toISOString(),
    };
    updateDb((db) => {
      db.homework.unshift(item);
      appendAudit(db, user.id, user.fullName, 'HOMEWORK_CREATED', 'homework', item.id, `${item.subject}: ${item.title}`);
    });
    return NextResponse.json({ ok: true, data: item }, { status: 201 });
  }

  if (body.action === 'enter_marks') {
    const parsed = marksEntrySchema.safeParse(body.payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid marks' }, { status: 400 });
    }
    const db = readDb();
    const stu = db.students.find((s) => s.id === parsed.data.studentId);
    if (!stu || !assigned.has(`${stu.className}::${stu.sectionName}`)) {
      return NextResponse.json({ ok: false, error: 'Forbidden: student is not in your assigned classes' }, { status: 403 });
    }
    const pct = (parsed.data.marksObtained / parsed.data.maxMarks) * 100;
    const gradeLetter = pct >= 90 ? 'A1' : pct >= 80 ? 'A2' : pct >= 70 ? 'B1' : pct >= 60 ? 'B2' : pct >= 50 ? 'C1' : 'C2';
    const mark = {
      id: `mk-${Date.now()}`,
      ...parsed.data,
      gradeLetter,
    };
    updateDb((d) => {
      d.marks.unshift(mark);
      appendAudit(d, user.id, user.fullName, 'MARKS_ENTERED', 'marks', mark.id, `${stu.fullName} ${mark.subject}: ${mark.marksObtained}/${mark.maxMarks}`);
    });
    return NextResponse.json({ ok: true, data: mark }, { status: 201 });
  }

  return NextResponse.json({ ok: false, error: 'Unsupported action' }, { status: 400 });
}
