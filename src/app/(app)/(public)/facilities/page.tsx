import type { Metadata } from 'next';
import Image from 'next/image';
import { PageHero } from '@/components/public/PageHero';
import { StaggerCard, StaggerGrid } from '@/components/public/MotionPrimitives';
import { getCmsHero } from '@/lib/cms/server-page';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Campus Facilities & Skill Labs',
  description: 'Explore Science Labs, Maths Lab, Computer & AI Lab, CognoSpace Composite Skill Lab, Library, Sports & Transport at Olivemount Attapur.',
};

export default function FacilitiesPage() {
  const db = readDb();
  const modFacilities = (db.adminModules?.facilities || [])
    .filter((f) => f.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const items =
    modFacilities.length > 0
      ? modFacilities.map((f) => ({
          id: f.id,
          name: f.title,
          category: f.category || 'Campus Facility',
          image: f.image || '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg',
          summary: f.details || f.subtitle || '',
        }))
      : db.facilities;

  const hero = getCmsHero('/facilities', {
    eyebrow: 'Campus Infrastructure',
    title: 'Facilities, Labs & Sports',
    subtitle: 'Spacious smart classrooms, 7 dedicated laboratories, CognoSpace Skill Lab, sports arenas, and CCTV-monitored safety.',
  });

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'Facilities', href: '/facilities' }]}
      />
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <StaggerGrid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((fac) => (
            <StaggerCard key={fac.id} className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition hover:shadow-lg">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={fac.image} alt={fac.name} fill sizes="33vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-6">
                <span className="rounded-full bg-[#EEF4FB] px-3 py-1 text-[11px] font-bold text-[#0D326D]">{fac.category}</span>
                <h2 className="font-display mt-3 text-xl font-bold text-[#0D326D]">{fac.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{fac.summary}</p>
              </div>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>
    </>
  );
}
