import type { Metadata } from 'next';
import { PageHero } from '@/components/public/PageHero';

export const metadata: Metadata = {
  title: 'Privacy & DPDP Compliance Policy',
  description: 'Privacy, student data protection, and Indian DPDP Act 2023 compliance policy for Olivemount Global School.',
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Data Protection"
        title="Privacy & Children's Data Protection Policy"
        subtitle="Olivemount Global School is committed to protecting the privacy, safety, and personal data of students, parents, and staff."
        crumbs={[{ label: 'Privacy Policy', href: '/privacy-policy' }]}
      />
      <section className="mx-auto max-w-4xl space-y-5 px-4 py-14 text-sm leading-relaxed text-[#475569]">
        <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0D326D]">1. Information Collection &amp; Parental Consent (DPDP Act 2023)</h2>
          <p>We collect parent contact details, admission enquiries, and student enrollment records only with explicit parental consent for educational administration, admissions communication, and statutory CBSE reporting.</p>
          <h2 className="font-display text-xl font-bold text-[#0D326D]">2. Children&apos;s Privacy &amp; Access Controls</h2>
          <p>Student profiles, medical notes, attendance, academic marks, and fee records are strictly isolated via role-based access control and PostgreSQL Row Level Security. Parents can access only their own children&apos;s records. We never sell or rent personal data to third parties.</p>
          <h2 className="font-display text-xl font-bold text-[#0D326D]">3. Security &amp; Data Retention</h2>
          <p>Sensitive identifiers such as Aadhar numbers are masked, uploaded documents are stored in private access-controlled buckets, and authenticated portal pages are excluded from offline public caching.</p>
        </div>
      </section>
    </>
  );
}
