'use client';

import { useEffect, useState } from 'react';
import { BookPlus, CheckSquare, ClipboardList, Download } from 'lucide-react';
import { AttendanceRecord, ExamMark, HomeworkItem, ParentRequest, Student } from '@/lib/types';
import { LiveChatTakeoverPanel } from './LiveChatTakeoverPanel';

interface TeacherData {
  assignedSections: { className: string; sectionName: string }[];
  students: Student[];
  attendance: AttendanceRecord[];
  homework: HomeworkItem[];
  marks: ExamMark[];
  parentRequests: ParentRequest[];
}

export function TeacherWorkspace() {
  const [data, setData] = useState<TeacherData | null>(null);
  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [hw, setHw] = useState({ className: 'Grade 5', sectionName: 'A', subject: 'English', title: '', description: '', dueDate: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10) });
  const [markForm, setMarkForm] = useState({ studentId: 'stu-101', examName: 'Periodic Test 2', term: 'Term 1 (2026-27)', subject: 'English', marksObtained: 45, maxMarks: 50, remarks: 'Well done' });
  const [msg, setMsg] = useState('');

  async function load() {
    const res = await fetch('/api/erp/teacher');
    const j = await res.json();
    if (j.ok) setData(j.data);
  }

  useEffect(() => {
    load();
  }, []);

  const today = attendanceDate;

  const filteredStudents = !data
    ? []
    : selectedSection === 'ALL'
      ? data.students
      : data.students.filter((s) => `${s.className}::${s.sectionName}` === selectedSection);

  async function markAttendance(student: Student, status: 'present' | 'absent' | 'late') {
    const res = await fetch('/api/erp/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'mark_attendance',
        payload: {
          className: student.className,
          sectionName: student.sectionName,
          date: today,
          entries: [{ studentId: student.id, status }],
        },
      }),
    });
    const j = await res.json();
    if (j.ok) {
      setMsg(`Attendance marked ${status.toUpperCase()} for ${student.fullName}.`);
      await load();
    }
  }

  async function markAllPresent() {
    if (!data || filteredStudents.length === 0) return;
    const grouped = new Map<string, { className: string; sectionName: string; studentId: string; status: 'present' }[]>();
    for (const stu of filteredStudents) {
      const key = `${stu.className}::${stu.sectionName}`;
      const list = grouped.get(key) || [];
      list.push({ className: stu.className, sectionName: stu.sectionName, studentId: stu.id, status: 'present' });
      grouped.set(key, list);
    }
    for (const entries of grouped.values()) {
      await fetch('/api/erp/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'mark_attendance',
          payload: {
            className: entries[0].className,
            sectionName: entries[0].sectionName,
            date: today,
            entries: entries.map((e) => ({ studentId: e.studentId, status: e.status })),
          },
        }),
      });
    }
    setMsg(`Marked ${filteredStudents.length} students PRESENT for ${today}.`);
    await load();
  }

  function exportAttendanceCsv() {
    if (!data) return;
    const rows = [
      ['AdmissionNo', 'StudentName', 'Class', 'Section', 'RollNo', 'Date', 'Status'].join(','),
      ...filteredStudents.map((stu) => {
        const rec = data.attendance.find((a) => a.studentId === stu.id && a.date === today);
        return [stu.admissionNo, `"${stu.fullName}"`, stu.className, stu.sectionName, stu.rollNumber, today, rec?.status || 'unmarked'].join(',');
      }),
    ].join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function postHomework(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/erp/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_homework', payload: hw }),
    });
    const j = await res.json();
    if (j.ok) {
      setHw({ ...hw, title: '', description: '' });
      setMsg('Homework published to class & Parent Portal.');
      await load();
    }
  }

  async function postMarks(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/erp/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enter_marks', payload: { ...markForm, marksObtained: Number(markForm.marksObtained), maxMarks: Number(markForm.maxMarks) } }),
    });
    const j = await res.json();
    if (j.ok) {
      setMsg('Assessment marks recorded.');
      await load();
    }
  }

  if (!data) return <div className="p-6 text-sm text-slate-500">Loading teacher workspace...</div>;

  const todayRecords = data.attendance.filter(
    (a) => a.date === today && filteredStudents.some((s) => s.id === a.studentId)
  );
  const presentCount = todayRecords.filter((a) => a.status === 'present').length;
  const absentCount = todayRecords.filter((a) => a.status === 'absent').length;
  const lateCount = todayRecords.filter((a) => a.status === 'late').length;
  const ratePct = filteredStudents.length > 0 ? Math.round(((presentCount + lateCount) / filteredStudents.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {msg && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">{msg}</div>}

      {/* Attendance KPI Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-slate-500">Class Students</p>
          <p className="font-display mt-1 text-2xl font-bold text-[#0D326D]">{filteredStudents.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-emerald-700">Present Today</p>
          <p className="font-display mt-1 text-2xl font-bold text-emerald-700">{presentCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-rose-600">Absent / Late</p>
          <p className="font-display mt-1 text-2xl font-bold text-rose-600">{absentCount} / {lateCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-[#F97316]">Attendance Rate</p>
          <p className="font-display mt-1 text-2xl font-bold text-[#F97316]">{ratePct}%</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-[#F97316]" />
            <h2 className="font-display text-lg font-bold text-[#0D326D]">
              Smart Attendance ({data.assignedSections.map((s) => `${s.className}-${s.sectionName}`).join(', ')}) — {today}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-[#0D326D]"
            >
              <option value="ALL">All Assigned Classes</option>
              {data.assignedSections.map((sec) => (
                <option key={`${sec.className}-${sec.sectionName}`} value={`${sec.className}::${sec.sectionName}`}>
                  {sec.className}-{sec.sectionName}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0D326D]"
            />
            <button
              type="button"
              onClick={markAllPresent}
              className="rounded-full bg-[#0D326D] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#14438E]"
            >
              Mark All Present
            </button>
            <button
              type="button"
              onClick={exportAttendanceCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-bold text-[#0D326D] hover:bg-slate-100"
            >
              <Download className="h-3.5 w-3.5" /> Export Report
            </button>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {filteredStudents.map((stu) => {
            const todayRec = data.attendance.find((a) => a.studentId === stu.id && a.date === today);
            return (
              <div key={stu.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-bold text-[#0D326D]">{stu.fullName} ({stu.className}-{stu.sectionName})</p>
                  <p className="text-slate-500">Roll: {stu.rollNumber} • Today: <strong className="uppercase">{todayRec?.status || 'Not Marked'}</strong></p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => markAttendance(stu, 'present')} className="rounded-full bg-emerald-700 px-3.5 py-1.5 font-semibold text-white hover:bg-emerald-800">Present</button>
                  <button type="button" onClick={() => markAttendance(stu, 'late')} className="rounded-full bg-amber-500 px-3.5 py-1.5 font-semibold text-white hover:bg-amber-600">Late</button>
                  <button type="button" onClick={() => markAttendance(stu, 'absent')} className="rounded-full bg-red-600 px-3.5 py-1.5 font-semibold text-white hover:bg-red-700">Absent</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={postHomework} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <BookPlus className="h-5 w-5 text-[#F97316]" />
            <h2 className="font-display text-lg font-bold text-[#0D326D]">Assign Homework</h2>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <select value={`${hw.className}::${hw.sectionName}`} onChange={(e) => { const [c, s] = e.target.value.split('::'); setHw({ ...hw, className: c, sectionName: s }); }} className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs">
              {data.assignedSections.map((sec) => <option key={`${sec.className}-${sec.sectionName}`} value={`${sec.className}::${sec.sectionName}`}>{sec.className}-{sec.sectionName}</option>)}
            </select>
            <input required placeholder="Subject" value={hw.subject} onChange={(e) => setHw({ ...hw, subject: e.target.value })} className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs" />
            <input required type="date" value={hw.dueDate} onChange={(e) => setHw({ ...hw, dueDate: e.target.value })} className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs" />
          </div>
          <input required placeholder="Homework Title" value={hw.title} onChange={(e) => setHw({ ...hw, title: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Instructions..." value={hw.description} onChange={(e) => setHw({ ...hw, description: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-full bg-[#0D326D] px-5 py-2 text-xs font-bold text-white">Publish Homework</button>
        </form>

        <form onSubmit={postMarks} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#F97316]" />
            <h2 className="font-display text-lg font-bold text-[#0D326D]">Enter Assessment Marks</h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={markForm.studentId} onChange={(e) => setMarkForm({ ...markForm, studentId: e.target.value })} className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs">
              {data.students.map((s) => <option key={s.id} value={s.id}>{s.fullName} ({s.className})</option>)}
            </select>
            <input required placeholder="Subject" value={markForm.subject} onChange={(e) => setMarkForm({ ...markForm, subject: e.target.value })} className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input required placeholder="Exam Name" value={markForm.examName} onChange={(e) => setMarkForm({ ...markForm, examName: e.target.value })} className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs" />
            <input required type="number" placeholder="Scored" value={markForm.marksObtained} onChange={(e) => setMarkForm({ ...markForm, marksObtained: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs" />
            <input required type="number" placeholder="Max" value={markForm.maxMarks} onChange={(e) => setMarkForm({ ...markForm, maxMarks: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs" />
          </div>
          <input placeholder="Teacher Remarks" value={markForm.remarks} onChange={(e) => setMarkForm({ ...markForm, remarks: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-full bg-[#F97316] px-5 py-2 text-xs font-bold text-white">Save Marks</button>
        </form>
      </div>

      <LiveChatTakeoverPanel />
    </div>
  );
}
