'use client';

import { useEffect, useState } from 'react';
import { CalendarCheck2, Clock, Loader2 } from 'lucide-react';

interface SlotItem {
  slot: string;
  available: boolean;
}

export function VisitBookingForm() {
  const defaultDate = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const [date, setDate] = useState(defaultDate);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [interactionType, setInteractionType] = useState<'Campus Tour' | 'Academic Counselling' | 'Principal Interaction' | 'Interaction / Assessment'>('Campus Tour');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [studentName, setStudentName] = useState('');
  const [interestedGrade, setInterestedGrade] = useState('Nursery');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<{ appointmentDate: string; slotTime: string; counsellorName: string } | null>(null);

  useEffect(() => {
    fetch(`/api/public/visits?campusId=campus-attapur&date=${encodeURIComponent(date)}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.ok && j.data?.slots) {
          setSlots(j.data.slots);
          const firstAvail = j.data.slots.find((s: SlotItem) => s.available);
          setSelectedSlot(firstAvail ? firstAvail.slot : '');
        }
      })
      .catch(() => undefined);
  }, [date, confirmed]);

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/public/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campusId: 'campus-attapur',
          appointmentDate: date,
          slotTime: selectedSlot,
          interactionType,
          parentName,
          phone,
          email,
          studentName,
          interestedGrade,
          consentAccepted,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || 'Unable to book slot');
      } else {
        setConfirmed(json.data);
      }
    } catch {
      setError('Network error while booking visit');
    } finally {
      setLoading(false);
    }
  }

  if (confirmed) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <div className="flex items-start gap-3">
          <CalendarCheck2 className="h-6 w-6 shrink-0 text-emerald-700" />
          <div>
            <h3 className="font-display text-lg font-bold text-emerald-950">Campus Visit Confirmed</h3>
            <p className="mt-1 text-sm text-emerald-800">
              Scheduled for <strong>{confirmed.appointmentDate}</strong> at <strong>{confirmed.slotTime}</strong> with counsellor <strong>{confirmed.counsellorName}</strong>.
            </p>
            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
            >
              Book Another Visit
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleBook} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Select Date *</label>
          <input
            type="date"
            required
            min={new Date().toISOString().slice(0, 10)}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Interaction Type *</label>
          <select
            value={interactionType}
            onChange={(e) => setInteractionType(e.target.value as typeof interactionType)}
            className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
          >
            <option value="Campus Tour">Campus Tour</option>
            <option value="Academic Counselling">Academic Counselling</option>
            <option value="Principal Interaction">Principal Interaction</option>
            <option value="Interaction / Assessment">Interaction / Assessment</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold text-[#0D326D]">Available Time Slots (Attapur Campus) *</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {slots.map((item) => (
            <button
              key={item.slot}
              type="button"
              disabled={!item.available}
              onClick={() => setSelectedSlot(item.slot)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                !item.available
                  ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 line-through'
                  : selectedSlot === item.slot
                  ? 'border-[#0D326D] bg-[#0D326D] text-white'
                  : 'border-[#0D326D]/20 bg-white text-[#0D326D] hover:border-[#0D326D]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {item.slot}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Parent Name *</label>
          <input required value={parentName} onChange={(e) => setParentName(e.target.value)} className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Mobile Number *</label>
          <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Email *</label>
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Student Name *</label>
          <input required value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Interested Grade *</label>
          <select value={interestedGrade} onChange={(e) => setInterestedGrade(e.target.value)} className="w-full rounded-xl border border-[#0D326D]/20 bg-white px-3.5 py-2.5 text-sm">
            {['Nursery', 'PP 1 (LKG)', 'PP 2 (UKG)', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#475569]">
        <input type="checkbox" required checked={consentAccepted} onChange={(e) => setConsentAccepted(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0D326D]" />
        <span>I agree to receive visit confirmation &amp; reminders from Olivemount Global School.</span>
      </label>

      <button
        type="submit"
        disabled={loading || !selectedSlot}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D326D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#14438E] disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Confirm Campus Visit Slot
      </button>
    </form>
  );
}
