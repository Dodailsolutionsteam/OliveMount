import type { Metadata } from 'next';
import { PageHero } from '@/components/public/PageHero';
import { StaggerCard, StaggerGrid } from '@/components/public/MotionPrimitives';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCmsHero } from '@/lib/cms/server-page';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions (Admissions & Academics)',
  description: 'Answers to parent questions on CBSE curriculum, age criteria, fee structure, campus visits, PTMs, and admission timelines in Attapur.',
};

export default function FaqsPage() {
  const db = readDb();
  const modFaqs = (db.adminModules?.faqs || [])
    .filter((f) => f.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const activeFaqs =
    modFaqs.length > 0
      ? modFaqs.map((f) => ({
          id: f.id,
          question: f.title,
          answer: f.subtitle || f.details || '',
        }))
      : db.faqs.filter((f) => f.isPublished);

  const hero = getCmsHero('/faqs', {
    eyebrow: 'Parents Help Center',
    title: 'Frequently Asked Questions',
    subtitle: 'Clear answers regarding Olivemount Global School admissions, CBSE norms, campus tours, and academic progress.',
  });

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: activeFaqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }}
      />
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'FAQs', href: '/faqs' }]}
      />
      <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <StaggerGrid className="space-y-4">
          {activeFaqs.map((f) => (
            <StaggerCard key={f.id}>
              <details open className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                <summary className="cursor-pointer font-display text-lg font-bold text-[#0D326D]">{f.question}</summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.answer}</p>
              </details>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>
    </>
  );
}
