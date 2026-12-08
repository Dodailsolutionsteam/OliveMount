import type { Metadata } from 'next';
import { EnquiryForm } from '@/components/public/EnquiryForm';
import { PageHero } from '@/components/public/PageHero';

export const metadata: Metadata = {
  title: 'Online Admission Enquiry',
  description: 'Submit an admission enquiry for Nursery to Grade XII at Olivemount Global School, Attapur, Hyderabad.',
};

export default function AdmissionEnquiryPage() {
  return (
    <>
      <PageHero
        eyebrow="Admissions CRM"
        title="Online Admission Enquiry"
        subtitle="Share your child's details below. Every enquiry receives an instant reference code and prompt counsellor follow-up."
        crumbs={[{ label: 'Admissions', href: '/admissions' }, { label: 'Enquiry', href: '/admissions/enquiry' }]}
      />
      <section className="mx-auto max-w-4xl px-4 py-14">
        <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-sm sm:p-10">
          <EnquiryForm landingPage="/admissions/enquiry" />
        </div>
      </section>
    </>
  );
}
