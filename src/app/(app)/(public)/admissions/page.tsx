import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, CheckCircle2, FileText } from 'lucide-react';
import { PageHero } from '@/components/public/PageHero';
import { getCmsHero } from '@/lib/cms/server-page';
import { ADMISSION_DOCUMENTS_REQUIRED, AGE_CRITERIA_2026_27 } from '@/lib/data/verified-school-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admissions Procedure & Age Criteria (2026–27)',
  description: 'CBSE admission process, age cutoff criteria (31st May), required documents (NPEN, TC, Birth Certificate), and fee links for Olivemount Attapur.',
};

export default function AdmissionsPage() {
  const hero = getCmsHero('/admissions', {
    eyebrow: 'Admissions Open 2026–27',
    title: 'Admissions & Procedure',
    subtitle: 'Dedicated Admission Counsellors guide parents smoothly from first enquiry and campus tour through document verification and enrollment.',
  });

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'Admissions', href: '/admissions' }]}
      />
      <section className="mx-auto max-w-7xl space-y-12 px-4 py-14">
        <div className="flex flex-wrap gap-3">
          <Link href="/admissions/enquiry" className="rounded-xl bg-[#F97316] px-6 py-3 text-sm font-semibold text-white">Start Online Enquiry</Link>
          <Link href="/admissions/visit" className="inline-flex items-center gap-2 rounded-xl bg-[#0D326D] px-6 py-3 text-sm font-semibold text-white">
            <Calendar className="h-4 w-4" /> Book Campus Visit
          </Link>
          <a
            href="/media/migrated/olivemountglobalschool_com/docs/2026-27-Fee_cb7a9743.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#0D326D]/20 bg-white px-6 py-3 text-sm font-semibold text-[#0D326D]"
          >
            <FileText className="h-4 w-4 text-[#F97316]" /> Download 2026–27 Fee Structure (PDF)
          </a>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-xs lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#0D326D]">CBSE Age Criteria (Academic Year 2026–27)</h2>
            <p className="mt-1 text-xs text-[#475569]">Per CBSE &amp; Telangana State Government norms (strictly no age relaxation).</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#0D326D]/15 text-xs uppercase text-[#475569]">
                    <th className="py-2.5">Class / Grade</th>
                    <th className="py-2.5">Date of Birth Cutoff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {AGE_CRITERIA_2026_27.map((row) => (
                    <tr key={row.grade}>
                      <td className="py-2.5 font-semibold text-[#0D326D]">{row.grade}</td>
                      <td className="py-2.5 text-[#475569]">{row.cutoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-xs lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-[#0D326D]">Documents to be Submitted</h2>
            <ul className="mt-5 space-y-3">
              {ADMISSION_DOCUMENTS_REQUIRED.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5 text-sm text-[#475569]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0D326D]" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
