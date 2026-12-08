'use client';

import { useState } from 'react';
import { Briefcase, CheckCircle2, Loader2 } from 'lucide-react';
import { PageHero } from '@/components/public/PageHero';

const OPENINGS = [
  { title: 'Pre-Primary Teacher', qual: 'Graduation with PPTC / ECE / B.Ed.', exp: '3 to 10 years' },
  { title: 'Home Room Teacher (HRT)', qual: 'Graduation / B.Ed.', exp: '3 to 10 years' },
  { title: 'Secondary Teacher', qual: 'Post-Graduation with B.Ed. / M.Ed.', exp: '3 to 10 years' },
  { title: 'Senior Secondary Teacher', qual: 'Post-Graduation with B.Ed. / M.Ed.', exp: '3 to 10 years' },
  { title: 'Heads of Department (HODs)', qual: 'Post-Graduation with B.Ed. / M.Ed.', exp: '10 to 15 years' },
];

export default function CareersPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    roleApplied: OPENINGS[0].title,
    qualification: '',
    experienceYears: '3',
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('/api/public/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const j = await res.json();
      if (!res.ok || !j.ok) setErr(j.error || 'Could not submit');
      else setDone(true);
    } catch {
      setErr('Network error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Join Our Faculty"
        title="Careers at Olivemount"
        subtitle="Inspire minds and build futures. Explore active teaching and academic leadership openings in Attapur, Hyderabad."
        crumbs={[{ label: 'Careers', href: '/careers' }]}
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <h2 className="font-display text-2xl font-bold text-[#0D326D]">Current Openings</h2>
          {OPENINGS.map((job) => (
            <div key={job.title} className="flex items-start justify-between gap-4 rounded-2xl border border-[#0D326D]/10 bg-white p-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0D326D]">{job.title}</h3>
                <p className="mt-1 text-xs text-[#475569]">Qualification: {job.qual}</p>
                <p className="text-xs text-[#F97316]">Experience: {job.exp}</p>
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, roleApplied: job.title })}
                className="shrink-0 rounded-xl bg-[#EEF4FB] px-3 py-1.5 text-xs font-semibold text-[#0D326D] hover:bg-[#0D326D] hover:text-white"
              >
                Apply
              </button>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
          <div className="mb-4 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-[#F97316]" />
            <h2 className="font-display text-xl font-bold text-[#0D326D]">Faculty &amp; Staff Application</h2>
          </div>
          {done ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
              <CheckCircle2 className="mb-2 h-5 w-5 text-emerald-700" />
              Thank you! Your application has been received by our HR Manager.
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {err && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{err}</p>}
              <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-xl border border-[#0D326D]/20 px-3.5 py-2.5 text-sm" />
              <div className="grid gap-4 sm:grid-cols-2">
                <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-[#0D326D]/20 px-3.5 py-2.5 text-sm" />
                <input required type="tel" placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#0D326D]/20 px-3.5 py-2.5 text-sm" />
              </div>
              <select value={form.roleApplied} onChange={(e) => setForm({ ...form, roleApplied: e.target.value })} className="w-full rounded-xl border border-[#0D326D]/20 px-3.5 py-2.5 text-sm">
                {OPENINGS.map((o) => <option key={o.title} value={o.title}>{o.title}</option>)}
              </select>
              <div className="grid gap-4 sm:grid-cols-2">
                <input required placeholder="Highest Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="w-full rounded-xl border border-[#0D326D]/20 px-3.5 py-2.5 text-sm" />
                <input required type="number" min={0} placeholder="Years Experience" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} className="w-full rounded-xl border border-[#0D326D]/20 px-3.5 py-2.5 text-sm" />
              </div>
              <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D326D] py-3 text-sm font-semibold text-white">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />} Submit Application
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
