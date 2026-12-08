import type { Metadata } from 'next';
import { PageHero } from '@/components/public/PageHero';
import { VisitBookingForm } from '@/components/public/VisitBookingForm';

export const metadata: Metadata = {
  title: 'Schedule a Campus Visit — Attapur',
  description: 'Book an instant confirmed campus tour, academic counselling, or interaction slot at Olivemount Global School, Attapur.',
};

export default function CampusVisitPage() {
  return (
    <>
      <PageHero
        eyebrow="Live Slot Booking"
        title="Schedule a Campus Visit"
        subtitle="Select your preferred date, available time slot, and interaction type at our Nalanda Nagar, Attapur Campus."
        crumbs={[{ label: 'Admissions', href: '/admissions' }, { label: 'Book Visit', href: '/admissions/visit' }]}
      />
      <section className="mx-auto max-w-3xl px-4 py-14">
        <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-sm sm:p-10">
          <VisitBookingForm />
        </div>
      </section>
    </>
  );
}
