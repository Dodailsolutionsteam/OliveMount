'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';

const GRADES = [
  'Nursery', 'PP 1 (LKG)', 'PP 2 (UKG)', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4',
  'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12',
];

export function EnquiryForm({
  compact = false,
  landingPage = '/admissions/enquiry',
  sourceCode = 'website_enquiry',
}: {
  compact?: boolean;
  landingPage?: string;
  sourceCode?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<{ leadCode: string; message: string } | null>(null);

  const [form, setForm] = useState({
    parentName: '',
    phone: '',
    whatsapp: '',
    email: '',
    studentName: '',
    studentDob: '',
    gender: 'Male',
    currentSchool: '',
    previousGrade: '',
    interestedGrade: 'Nursery',
    academicYear: '2026-27',
    campusId: 'campus-attapur',
    residentialLocation: '',
    preferredContactTime: 'Morning (9 AM - 12 PM)',
    sourceCode,
    message: '',
    consentAccepted: false,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, landingPage }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not submit enquiry');
      } else {
        setSuccess({ leadCode: json.data.leadCode, message: json.data.message });
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
          <div>
            <p className="font-display text-lg font-bold">Enquiry Reference: {success.leadCode}</p>
            <p className="mt-1 text-sm text-emerald-800">{success.message}</p>
            <button
              type="button"
              onClick={() => setSuccess(null)}
              className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Submit Another Enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Parent / Guardian Name *</label>
          <input
            required
            value={form.parentName}
            onChange={(e) => setForm({ ...form, parentName: e.target.value })}
            placeholder="Full Name"
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Mobile Number *</label>
          <input
            required
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98490 XXXXX"
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Email Address *</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="parent@example.com"
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Student Name *</label>
          <input
            required
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
            placeholder="Child's Full Name"
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Interested Grade *</label>
          <select
            value={form.interestedGrade}
            onChange={(e) => setForm({ ...form, interestedGrade: e.target.value })}
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Academic Year</label>
          <select
            value={form.academicYear}
            onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          >
            <option value="2026-27">2026–27</option>
            <option value="2027-28">2027–28</option>
          </select>
        </div>

        {!compact && (
          <>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0D326D]">WhatsApp Number</label>
              <input
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="Same as mobile if blank"
                className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Student Date of Birth</label>
              <input
                type="date"
                value={form.studentDob}
                onChange={(e) => setForm({ ...form, studentDob: e.target.value })}
                className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Residential Locality</label>
              <input
                value={form.residentialLocation}
                onChange={(e) => setForm({ ...form, residentialLocation: e.target.value })}
                placeholder="e.g., Attapur, Upperpally, Rajendra Nagar"
                className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Current School</label>
              <input
                value={form.currentSchool}
                onChange={(e) => setForm({ ...form, currentSchool: e.target.value })}
                placeholder="Optional"
                className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Preferred Contact Time</label>
              <select
                value={form.preferredContactTime}
                onChange={(e) => setForm({ ...form, preferredContactTime: e.target.value })}
                className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
              >
                <option>Morning (9 AM - 12 PM)</option>
                <option>Afternoon (12 PM - 3 PM)</option>
                <option>Evening (3 PM - 6 PM)</option>
              </select>
            </div>
          </>
        )}
      </div>

      {!compact && (
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Message / Questions</label>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Share transport needs, previous grade details, or preferred visit dates..."
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          />
        </div>
      )}

      <label className="flex items-start gap-2.5 text-xs text-[#475569]">
        <input
          type="checkbox"
          required
          checked={form.consentAccepted}
          onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-[#0D326D]/30 accent-[#0D326D]"
        />
        <span>
          I consent to Olivemount Global School contacting me via Phone, WhatsApp, or Email regarding this admission enquiry in accordance with the Privacy &amp; DPDP Policy.
        </span>
      </label>

      <button
        type="submit"
        disabled={loading}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-md transition hover:scale-[1.01] disabled:opacity-60 ${
          compact ? 'bg-[#F97316] hover:bg-[#EA580C]' : 'bg-[#0D326D] hover:bg-[#14438E]'
        }`}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Submit Admission Enquiry
      </button>
    </form>
  );
}
