import { redirect } from 'next/navigation';
import { PortalShell } from '@/components/portal/PortalShell';
import { getCurrentSession } from '@/lib/auth/server';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export default async function StudentPortalPage() {
  const user = await getCurrentSession();
  if (!user) redirect('/login');
  if (!user.roles.some((r) => ['student', 'super_admin'].includes(r))) redirect('/login');

  const db = readDb();
  const student = db.students[0];
  const homework = db.homework.filter((h) => h.className === student.className && h.sectionName === student.sectionName);
  const timetable = db.timetables.filter((t) => t.className === student.className && t.sectionName === student.sectionName);
  const marks = db.marks.filter((m) => m.studentId === student.id && m.published);

  return (
    <PortalShell user={user} title="Student Academic Hub" subtitle={`${student.fullName} • ${student.className}-${student.sectionName} (${student.admissionNo})`}>
      <div className="space-y-6">
        {(db.settings.myClassroomEnabled || db.settings.remoteClassesEnabled || db.settings.googleClassroomEnabled) && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Connected Learning &amp; Remote Classrooms</p>
              <p className="text-xs text-slate-600">Launch your live online classes ({db.settings.remoteClassProvider || 'Google Meet'}) and connected learning tools.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {db.settings.remoteClassesEnabled && (
                <a
                  href={db.settings.remoteClassDefaultUrl || 'https://meet.google.com/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#F97316] px-4 py-2 text-xs font-bold text-white hover:bg-[#EA580C]"
                >
                  Join Live Class ({db.settings.remoteClassProvider || 'Google Meet'})
                </a>
              )}
              {db.settings.myClassroomEnabled && (
                <a
                  href={db.settings.myClassroomUrl || 'https://myclassroom.digital/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#0D326D] px-4 py-2 text-xs font-bold text-white hover:bg-[#14438E]"
                >
                  Open MyClassroom
                </a>
              )}
              {db.settings.googleClassroomEnabled && (
                <a
                  href="https://classroom.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-[#0D326D] hover:bg-slate-100"
                >
                  Google Classroom
                </a>
              )}
            </div>
          </div>
        )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-lg font-bold text-[#0D326D]">My Homework</h2>
          <div className="mt-3 space-y-2.5 text-xs">
            {homework.map((h) => (
              <div key={h.id} className="rounded-xl bg-slate-50 p-3">
                <p className="font-bold text-[#0D326D]">{h.subject}: {h.title}</p>
                <p className="mt-1 text-slate-600">{h.description}</p>
                <p className="mt-1 text-[#F97316]">Due: {h.dueDate}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-lg font-bold text-[#0D326D]">Timetable &amp; Results</h2>
          <div className="mt-3 space-y-2 text-xs">
            {timetable.map((t) => (
              <div key={t.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="font-semibold">{t.day} P{t.period} ({t.time})</span>
                <span>{t.subject}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 text-xs">
            {marks.map((m) => (
              <div key={m.id} className="flex justify-between rounded-lg border border-slate-100 px-3 py-2">
                <span>{m.subject} ({m.examName})</span>
                <strong className="text-emerald-700">{m.marksObtained}/{m.maxMarks} ({m.gradeLetter})</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </PortalShell>
  );
}
