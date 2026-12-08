import type { Metadata } from 'next';
import { Trophy } from 'lucide-react';
import { PageHero } from '@/components/public/PageHero';
import { StaggerCard, StaggerGrid } from '@/components/public/MotionPrimitives';
import { getCmsHero } from '@/lib/cms/server-page';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Student & School Achievements',
  description: '100% CBSE Class X pass results, national karate medals, CBSE Cluster table tennis, skating championships, and IIT Bombay Olympiad finalists.',
};

export default function AchievementsPage() {
  const db = readDb();
  const modAwards = (db.adminModules?.awards_achievements || [])
    .filter((a) => a.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const items =
    modAwards.length > 0
      ? modAwards.map((a) => ({
          id: a.id,
          year: a.year || '2025-26',
          title: a.title,
          detail: a.details || a.subtitle || '',
        }))
      : db.achievements;

  const hero = getCmsHero('/achievements', {
    eyebrow: 'Pride of Olivemount',
    title: 'Awards & Student Achievements',
    subtitle: 'Celebrating academic distinction, sports championships, robotics, abacus, chess, and national-level competitions.',
  });

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'Achievements', href: '/achievements' }]}
      />
      <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
        <StaggerGrid className="space-y-4">
          {items.map((item) => (
            <StaggerCard key={item.id} className="flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:shadow-md">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">{item.year}</span>
                <h2 className="font-display mt-1 text-xl font-bold text-[#0D326D]">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.detail}</p>
              </div>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>
    </>
  );
}
