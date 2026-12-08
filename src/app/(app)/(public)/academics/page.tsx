import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/public/PageHero';
import { getCmsHero } from '@/lib/cms/server-page';
import { ACADEMIC_STAGES } from '@/lib/data/verified-school-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Academics & CBSE Curriculum (Nursery to Grade XII)',
  description: 'NEP 2020 aligned CBSE curriculum across Foundational, Preparatory, Middle, Secondary & Senior Secondary stages in Attapur.',
};

export default function AcademicsPage() {
  const hero = getCmsHero('/academics', {
    eyebrow: 'CBSE Affiliation No. 3630314',
    title: 'Academics & Curriculum',
    subtitle: 'A holistic NEP 2020-aligned CBSE learning journey from Pre-Primary (Nursery, PP1, PP2) through Grade XII.',
  });

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'Academics', href: '/academics' }]}
      />
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          {ACADEMIC_STAGES.map((stage) => (
            <div key={stage.stage} className="rounded-3xl border border-[#0D326D]/10 bg-white p-8 shadow-xs">
              <span className="rounded-full bg-[#EEF4FB] px-3 py-1 text-xs font-semibold text-[#0D326D]">{stage.nepTag}</span>
              <h2 className="font-display mt-4 text-2xl font-bold text-[#0D326D]">{stage.stage}</h2>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#F97316]">{stage.grades}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">{stage.description}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/academics/faculty" className="rounded-xl bg-[#0D326D] px-5 py-3 text-sm font-semibold text-white">Meet Our Faculty</Link>
          <Link href="/admissions/enquiry" className="rounded-xl bg-[#F97316] px-5 py-3 text-sm font-semibold text-white">Enquire for Admission</Link>
        </div>
      </section>
    </>
  );
}
