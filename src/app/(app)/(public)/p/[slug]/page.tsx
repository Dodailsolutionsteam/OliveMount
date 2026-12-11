import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/public/PageHero';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = readDb();
  const page = db.cmsPages.find((p) => p.slug === `/p/${slug}` && p.status === 'published');
  if (!page) {
    return { title: 'Page Not Found' };
  }

  return {
    title: page.title,
    description: page.metaDescription || `${page.title} — ${db.settings.schoolName}, Attapur, Hyderabad.`,
    alternates: { canonical: page.slug },
    openGraph: {
      title: `${page.title} | ${db.settings.schoolName}`,
      description: page.metaDescription || `${page.title} — ${db.settings.schoolName}, Attapur, Hyderabad.`,
    },
  };
}

export default async function DynamicCmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = readDb();
  const page = db.cmsPages.find((p) => p.slug === `/p/${slug}` && p.status === 'published');
  if (!page) notFound();

  const sections = [...page.sections].filter((s) => s.visible).sort((a, b) => a.order - b.order);

  return (
    <>
      <PageHero
        eyebrow="Olivemount Global School"
        title={page.title}
        subtitle={page.metaDescription}
        crumbs={[{ label: page.title, href: page.slug }]}
      />
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12">
        {sections.map((sec) => {
          const imgUrl = typeof sec.data?.imageUrl === 'string' ? sec.data.imageUrl : '';
          const ctaLabel = typeof sec.data?.ctaLabel === 'string' ? sec.data.ctaLabel : '';
          const ctaHref = typeof sec.data?.ctaHref === 'string' ? sec.data.ctaHref : '/admissions/enquiry';

          return (
            <section key={sec.id} className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-xs sm:p-10">
              <div className={imgUrl ? 'grid items-center gap-8 md:grid-cols-2' : ''}>
                <div>
                  {sec.subtitle && <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">{sec.subtitle}</p>}
                  <h2 className="font-display mt-1 text-2xl font-bold text-[#0D326D] sm:text-3xl">{sec.title}</h2>
                  {sec.body && <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[#475569]">{sec.body}</p>}
                  {ctaLabel && (
                    <Link href={ctaHref} className="mt-6 inline-block rounded-xl bg-[#0D326D] px-6 py-3 text-sm font-semibold text-white">
                      {ctaLabel}
                    </Link>
                  )}
                </div>
                {imgUrl && (
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#0D326D]/10">
                    <Image src={imgUrl} alt={sec.title} fill sizes="50vw" className="object-cover" />
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
