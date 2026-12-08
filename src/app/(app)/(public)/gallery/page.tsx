import type { Metadata } from 'next';
import Image from 'next/image';
import { PageHero } from '@/components/public/PageHero';
import { RevealSection, StaggerCard, StaggerGrid } from '@/components/public/MotionPrimitives';
import { VERIFIED_GALLERY_ITEMS } from '@/lib/data/verified-school-data';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Campus Photo Gallery',
  description: 'Explore campus classrooms, laboratories, library, sports week, and student life photographs at Olivemount Global School.',
};

export default function GalleryPage() {
  const db = readDb();
  const modGalleries = (db.adminModules?.galleries || [])
    .filter((g) => g.status === 'Active' && g.image)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const items =
    modGalleries.length > 0
      ? modGalleries.map((g) => ({
          id: g.id,
          album: g.category || 'Campus Moments',
          title: g.title,
          image: g.image!,
        }))
      : VERIFIED_GALLERY_ITEMS.map((g, i) => ({ id: `gal-fb-${i}`, ...g }));

  const albums = [...new Set(items.map((g) => g.album))];

  return (
    <>
      <PageHero
        eyebrow="Campus Moments"
        title="Campus Gallery"
        subtitle="Original photographs across our Attapur classrooms, laboratories, sports arenas, and creative studios."
        crumbs={[{ label: 'Gallery', href: '/gallery' }]}
      />
      <section className="mx-auto max-w-7xl space-y-12 px-5 py-14 sm:px-8">
        {albums.map((album) => (
          <RevealSection key={album}>
            <h2 className="font-display text-2xl font-bold text-[#0D326D]">{album}</h2>
            <StaggerGrid className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {items.filter((g) => g.album === album).map((item) => (
                <StaggerCard key={item.id} className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:shadow-lg">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={item.image} alt={item.title} fill sizes="25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="p-3.5 text-xs font-bold text-[#0D326D]">{item.title}</p>
                </StaggerCard>
              ))}
            </StaggerGrid>
          </RevealSection>
        ))}
      </section>
    </>
  );
}
