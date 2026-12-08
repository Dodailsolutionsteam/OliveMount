'use client';

import { useEffect, useState } from 'react';
import { BookOpen, CalendarCheck, CreditCard, Download, ExternalLink, FileText, MessageSquarePlus, Receipt, Video } from 'lucide-react';
import { AttendanceRecord, ExamMark, FeeInvoice, FeePayment, HomeworkItem, ParentRequest, Student, TimetableSlot } from '@/lib/types';

interface ParentData {
  children: Student[];
  attendance: AttendanceRecord[];
  homework: HomeworkItem[];
  marks: ExamMark[];
  timetables: TimetableSlot[];
  invoices: FeeInvoice[];
  payments: FeePayment[];
  requests: ParentRequest[];
}

export function ParentWorkspace() {
  const [data, setData] = useState<ParentData | null>(null);
  const [activeChildId, setActiveChildId] = useState('');
  const [reqKind, setReqKind] = useState<'leave' | 'teacher_appointment' | 'support' | 'feedback'>('leave');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [dateRangeOrSlot, setDateRangeOrSlot] = useState('');
  const [msg, setMsg] = useState('');

  async function load() {
    const res = await fetch('/api/erp/parent');
    const j = await res.json();
    if (j.ok) {
      setData(j.data);
      if (!activeChildId && j.data.children.length > 0) {
        setActiveChildId(j.data.children[0].id);
      }
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!activeChildId) return;
    const res = await fetch('/api/erp/parent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: activeChildId, kind: reqKind, subject, details, dateRangeOrSlot }),
    });
    const j = await res.json();
    if (j.ok) {
      setSubject('');
      setDetails('');
      setDateRangeOrSlot('');
      setMsg('Request submitted to school & class teacher.');
      await load();
    } else {
      setMsg(j.error || 'Could not submit request');
    }
  }

  async function payInvoice(inv: FeeInvoice) {
    const due = inv.totalAmount - inv.paidAmount;
    if (due <= 0) return;
    const res = await fetch('/api/erp/finance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId: inv.id, amount: due, method: 'upi' }),
    });
    const j = await res.json();
    if (j.ok) {
      setMsg(`Payment successful! Receipt ${j.data.payment.receiptNo} generated.`);
      await load();
    } else {
      setMsg(j.error || 'Payment failed');
    }
  }

  if (!data) return <div className="p-6 text-sm text-slate-500">Loading your family portal...</div>;
  const child = data.children.find((c) => c.id === activeChildId) || data.children[0];
  if (!child) return <div className="p-6 text-sm text-slate-500">No linked student profiles found.</div>;

  const childAttendance = data.attendance.filter((a) => a.studentId === child.id);
  const childHomework = data.homework.filter((h) => h.className === child.className && h.sectionName === child.sectionName);
  const childMarks = data.marks.filter((m) => m.studentId === child.id);
  const childTimetable = data.timetables.filter((t) => t.className === child.className && t.sectionName === child.sectionName);
  const childInvoices = data.invoices.filter((i) => i.studentId === child.id);
  const childPayments = data.payments.filter((p) => p.studentId === child.id);

  function downloadChildReport() {
    const lines = [
      `Olivemount Global School — Individual Student Report`,
      `Student,${child.fullName}`,
      `AdmissionNo,${child.admissionNo}`,
      `Class,${child.className}-${child.sectionName}`,
      ``,
      `ATTENDANCE RECORDS`,
      `Date,Status,Remarks`,
      ...childAttendance.map((a) => `${a.date},${a.status},"${a.remarks || ''}"`),
      ``,
      `ASSESSMENT MARKS`,
      `Exam,Subject,Obtained,Max,Grade,Remarks`,
      ...childMarks.map((m) => `"${m.examName}","${m.subject}",${m.marksObtained},${m.maxMarks},${m.gradeLetter},"${m.remarks || ''}"`),
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${child.admissionNo}-individual-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          {msg}
        </div>
      )}

      {/* Multi-Child Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {data.children.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveChildId(c.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                c.id === child.id ? 'bg-[#0D326D] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {c.fullName} ({c.className}-{c.sectionName})
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500">
          Student ID: <strong className="text-[#0D326D]">{child.admissionNo}</strong> • Roll: <strong>{child.rollNumber}</strong> • Route: <strong>{child.transportRoute || 'Self'}</strong>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <CalendarCheck className="h-4 w-4 text-emerald-600" /> Attendance Records
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0D326D]">
            {childAttendance.filter((a) => a.status === 'present').length} / {Math.max(1, childAttendance.length)} Present
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <BookOpen className="h-4 w-4 text-[#F97316]" /> Homework Tasks
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0D326D]">{childHomework.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <FileText className="h-4 w-4 text-indigo-600" /> Exam Subjects Graded
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0D326D]">{childMarks.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <CreditCard className="h-4 w-4 text-amber-600" /> Pending Fees
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0D326D]">
            ₹{childInvoices.reduce((s, i) => s + Math.max(0, i.totalAmount - i.paidAmount), 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Homework & Results */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-lg font-bold text-[#0D326D]">Class Homework &amp; Timetable</h2>
          <div className="mt-3 space-y-2.5">
            {childHomework.map((hw) => (
              <div key={hw.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="flex justify-between font-bold text-[#0D326D]">
                  <span>{hw.subject}: {hw.title}</span>
                  <span className="text-[#F97316]">Due {hw.dueDate}</span>
                </div>
                <p className="mt-1 text-slate-600">{hw.description}</p>
              </div>
            ))}
          </div>
          <h3 className="mt-5 text-xs font-bold uppercase text-slate-500">Timetable</h3>
          <div className="mt-2 space-y-1.5 text-xs">
            {childTimetable.map((t) => (
              <div key={t.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="font-semibold text-[#0D326D]">{t.day} P{t.period} ({t.time})</span>
                <span>{t.subject} — {t.teacherName}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#0D326D]">Individual Report Card &amp; Fee Invoices</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={downloadChildReport}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0D326D] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#14438E]"
              >
                <Download className="h-3.5 w-3.5" /> Download Child Report
              </button>
              <a
                href="https://myclassroom.digital/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FB] px-3.5 py-1.5 text-[11px] font-bold text-[#0D326D] hover:bg-blue-100"
              >
                <Video className="h-3.5 w-3.5 text-[#F97316]" /> MyClassroom / Live Class <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {childMarks.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-[#0D326D]">{m.subject} ({m.examName})</p>
                  <p className="text-slate-500">{m.remarks}</p>
                </div>
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800">
                  {m.marksObtained}/{m.maxMarks} ({m.gradeLetter})
                </span>
              </div>
            ))}
          </div>

          <h3 className="mt-5 text-xs font-bold uppercase text-slate-500">Fee Invoices &amp; Receipts</h3>
          <div className="mt-2 space-y-2">
            {childInvoices.map((inv) => {
              const due = inv.totalAmount - inv.paidAmount;
              return (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs">
                  <div>
                    <p className="font-bold text-[#0D326D]">{inv.title}</p>
                    <p className="text-slate-500">{inv.invoiceNo} • Total ₹{inv.totalAmount.toLocaleString('en-IN')} • Status: <strong className="uppercase">{inv.status}</strong></p>
                  </div>
                  {due > 0 ? (
                    <button type="button" onClick={() => payInvoice(inv)} className="rounded-lg bg-[#F97316] px-3 py-1.5 font-semibold text-white">
                      Pay ₹{due.toLocaleString('en-IN')}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><Receipt className="h-3.5 w-3.5" /> Paid</span>
                  )}
                </div>
              );
            })}
            {childPayments.map((p) => (
              <p key={p.id} className="text-[11px] text-slate-500">
                Receipt <strong>{p.receiptNo}</strong> • ₹{p.amount.toLocaleString('en-IN')} via {p.method.toUpperCase()} ({p.paidAt.slice(0, 10)})
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Parent Communication Form */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={submitRequest} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-[#F97316]" />
            <h2 className="font-display text-lg font-bold text-[#0D326D]">Submit Leave, Teacher Appointment or Support Request</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={reqKind} onChange={(e) => setReqKind(e.target.value as typeof reqKind)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs">
              <option value="leave">Student Leave Request</option>
              <option value="teacher_appointment">Teacher Appointment</option>
              <option value="support">School Support Ticket</option>
              <option value="feedback">Parent Feedback</option>
            </select>
            <input placeholder="Preferred Date / Slot (optional)" value={dateRangeOrSlot} onChange={(e) => setDateRangeOrSlot(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <input required placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Details..." value={details} onChange={(e) => setDetails(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-[#0D326D] px-5 py-2 text-xs font-semibold text-white">Send Request</button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-lg font-bold text-[#0D326D]">My Requests History</h2>
          <div className="mt-3 space-y-2">
            {data.requests.map((r) => (
              <div key={r.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-[#0D326D]">{r.subject}</span>
                  <span className="uppercase text-[#F97316]">{r.status}</span>
                </div>
                <p className="mt-1 text-slate-600">{r.studentName} • {r.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
