import type { Metadata } from 'next';
import { ExternalLink, FileCheck2 } from 'lucide-react';
import { PageHero } from '@/components/public/PageHero';
import { RevealSection } from '@/components/public/MotionPrimitives';
import { getCmsHero } from '@/lib/cms/server-page';
import { INFRASTRUCTURE_SARAS, MANDATORY_DISCLOSURE_DOCS } from '@/lib/data/verified-school-data';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mandatory Public Disclosure (Appendix IX)',
  description: 'CBSE Mandatory Public Disclosure, SARAS general information, staff details, campus infrastructure metrics, and official certificates.',
};

export default function MandatoryDisclosurePage() {
  const db = readDb();
  const { settings } = db;
  const modDocs = (db.adminModules?.documents || [])
    .filter((d) => d.status === 'Active' && d.url)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const docs =
    modDocs.length > 0
      ? modDocs.map((d, idx) => ({
          sl: idx + 1,
          title: d.title,
          url: d.url!,
          year: d.year || '2026-27',
        }))
      : MANDATORY_DISCLOSURE_DOCS;

  const hero = getCmsHero('/mandatory-disclosure', {
    eyebrow: 'CBSE Compliance — Appendix IX',
    title: 'Mandatory Public Disclosure',
    subtitle: 'Official SARAS 7 institutional details, infrastructure records, and verified statutory certificates.',
  });

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'Mandatory Disclosure', href: '/mandatory-disclosure' }]}
      />
      <section className="mx-auto max-w-6xl space-y-10 px-5 py-14 sm:px-8">
        <RevealSection className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[#0D326D]">A. General Information</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ['Name of School', settings.schoolName],
              ['CBSE Affiliation No.', settings.affiliationNo],
              ['CBSE School Code', settings.schoolCode],
              ['Complete Address', settings.address],
              ['School Email ID', settings.email],
              ['Contact Numbers', `${settings.primaryPhone} / ${settings.landlinePhones}`],
              ['Special Educator', INFRASTRUCTURE_SARAS.specialEducator],
              ['Counsellor & Wellness Teacher', INFRASTRUCTURE_SARAS.counsellorWellness],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-[#F8FAFC] p-3.5 text-sm">
                <p className="text-[11px] font-bold uppercase text-[#F97316]">{k}</p>
                <p className="mt-0.5 font-semibold text-[#0D326D]">{v}</p>
              </div>
            ))}
          </div>
        </RevealSection>

        <RevealSection className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[#0D326D]">B. School Infrastructure (SARAS)</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ['Campus Area', `${INFRASTRUCTURE_SARAS.campusAreaSqMtr} sq.m`],
              ['Classrooms', `${INFRASTRUCTURE_SARAS.classroomsCount} (${INFRASTRUCTURE_SARAS.classroomsSqMtr} sq.m)`],
              ['Laboratories', `${INFRASTRUCTURE_SARAS.labsCount} (${INFRASTRUCTURE_SARAS.labsSqMtr} sq.m)`],
              ['Internet Facility', INFRASTRUCTURE_SARAS.internetFacility],
              ['Girls Toilets', String(INFRASTRUCTURE_SARAS.girlsToilets)],
              ['Boys Toilets', String(INFRASTRUCTURE_SARAS.boysToilets)],
            ].map(([label, val]) => (
              <div key={label} className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 text-center">
                <p className="font-display text-lg font-bold text-[#0D326D]">{val}</p>
                <p className="mt-1 text-xs text-slate-600">{label}</p>
              </div>
            ))}
          </div>
        </RevealSection>

        <RevealSection className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[#0D326D]">C. Official Documents &amp; Certificates</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {docs.map((doc) => (
              <div key={doc.sl} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm">
                <div className="flex items-center gap-3">
                  <FileCheck2 className="h-4 w-4 shrink-0 text-[#0D326D]" />
                  <span className="font-medium text-slate-900">{doc.sl}. {doc.title}</span>
                  <span className="rounded-full bg-[#EEF4FB] px-2.5 py-0.5 text-[10px] font-bold text-[#0D326D]">{doc.year}</span>
                </div>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0D326D] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#14438E]"
                >
                  View PDF <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </RevealSection>
      </section>
    </>
  );
}
