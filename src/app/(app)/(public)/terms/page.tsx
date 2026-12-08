import type { Metadata } from 'next';
import { PageHero } from '@/components/public/PageHero';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms of use for the Olivemount Global School website, admissions portal, and parent/student ecosystem.',
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms & Conditions"
        subtitle="Terms governing the use of Olivemount Global School's digital website, admission forms, and authenticated portals."
        crumbs={[{ label: 'Terms', href: '/terms' }]}
      />
      <section className="mx-auto max-w-4xl px-4 py-14 text-sm leading-relaxed text-[#475569]">
        <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-8 space-y-4">
          <p>Admissions are subject to CBSE age criteria (31st May cutoff), seat availability, and verification of original Transfer Certificates, Birth Certificates, and NPEN details.</p>
          <p>Portal credentials issued to Parents, Students, Teachers, and Staff are strictly non-transferable. All sensitive mutations and downloads are logged for child safety and financial audit compliance.</p>
        </div>
      </section>
    </>
  );
}
