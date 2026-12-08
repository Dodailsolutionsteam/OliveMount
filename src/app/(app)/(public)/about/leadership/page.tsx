import type { Metadata } from 'next';
import Image from 'next/image';
import { PageHero } from '@/components/public/PageHero';
import { StaggerCard, StaggerGrid } from '@/components/public/MotionPrimitives';
import { LEADERSHIP_TEAM, SCHOOL_ASSETS } from '@/lib/data/verified-school-data';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Our Leadership & Founding Team',
  description: 'Meet the Founders and Directors leading Olivemount Global School, Attapur, Hyderabad.',
};

export default function LeadershipPage() {
  const db = readDb();
  const modLeaders = (db.adminModules?.our_teams || [])
    .filter((l) => l.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const leaders =
    modLeaders.length > 0
      ? modLeaders.map((l) => ({
          name: l.title,
          role: l.subtitle || 'Leadership Team',
          photo: l.image || SCHOOL_ASSETS.aboutClassroom,
          bio: l.details || '',
        }))
      : LEADERSHIP_TEAM;

  return (
    <>
      <PageHero
        eyebrow="Governance & Visionaries"
        title="Our Founding Team"
        subtitle="Experienced educators and infrastructure leaders shaping Olivemount Global School's academic quality and safe campus environment."
        crumbs={[{ label: 'About Us', href: '/about' }, { label: 'Leadership', href: '/about/leadership' }]}
      />
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <StaggerGrid className="grid gap-8 md:grid-cols-3">
          {leaders.map((leader) => (
            <StaggerCard key={leader.name} className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition hover:shadow-lg">
              <div className="relative aspect-[4/3] bg-[#EEF4FB]">
                <Image src={leader.photo} alt={leader.name} fill sizes="33vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">{leader.role}</p>
                <h2 className="font-display mt-1 text-xl font-bold text-[#0D326D]">{leader.name}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{leader.bio}</p>
              </div>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>
    </>
  );
}
