import type { Metadata } from 'next';
import Image from 'next/image';
import { PageHero } from '@/components/public/PageHero';
import { StaggerCard, StaggerGrid } from '@/components/public/MotionPrimitives';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCmsHero } from '@/lib/cms/server-page';
import { SCHOOL_ASSETS } from '@/lib/data/verified-school-data';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Faculty Directory',
  description: 'Experienced CBSE coordinators, HODs, homeroom educators, and sports mentors at Olivemount Global School, Attapur.',
};

export default function FacultyPage() {
  const db = readDb();
  const modFaculty = (db.adminModules?.faculties || [])
    .filter((f) => f.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const faculty =
    modFaculty.length > 0
      ? modFaculty.map((f) => ({
          id: f.id,
          name: f.title,
          role: f.subtitle || 'Educator',
          department: f.category || 'Academics',
          photo: f.image || SCHOOL_ASSETS.aboutClassroom,
          qualification: f.details || '',
        }))
      : db.faculty;

  const hero = getCmsHero('/academics/faculty', {
    eyebrow: 'Educators & Mentors',
    title: 'Faculty Directory',
    subtitle: 'Dedicated department heads, coordinators, and educators committed to academic clarity and student care.',
  });

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: faculty.map((f, i) => ({
            '@type': 'Person',
            position: i + 1,
            name: f.name,
            jobTitle: f.role,
            worksFor: { '@type': 'EducationalOrganization', name: 'Olivemount Global School' },
          })),
        }}
      />
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'Academics', href: '/academics' }, { label: 'Faculty', href: '/academics/faculty' }]}
      />
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <StaggerGrid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {faculty.map((member) => (
            <StaggerCard key={member.id} className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-md">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-[#EEF4FB]">
                <Image src={member.photo} alt={member.name} fill sizes="64px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F97316]">{member.department}</span>
                <h2 className="font-display truncate text-lg font-bold text-[#0D326D]">{member.name}</h2>
                <p className="text-xs font-medium text-slate-600">{member.role}</p>
                <p className="mt-1 truncate text-[11px] text-slate-500">{member.qualification}</p>
              </div>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>
    </>
  );
}
