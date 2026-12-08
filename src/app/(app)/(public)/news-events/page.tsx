import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageHero } from '@/components/public/PageHero';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'News, Events & Campus Updates',
  description: 'Latest CBSE board results, school events, CognoSpace Skill Lab updates, and campus announcements.',
};

export default function NewsEventsPage() {
  const { blogs } = readDb();
  const published = blogs.filter((b) => b.status === 'published');

  return (
    <>
      <PageHero
        eyebrow="Campus Journal"
        title="News, Events & Updates"
        subtitle="Academic milestones, student council investitures, STEM collaborations, and celebrations at Olivemount."
        crumbs={[{ label: 'News & Events', href: '/news-events' }]}
      />
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-6 md:grid-cols-3">
          {published.map((post) => (
            <Link key={post.id} href={`/news-events/${post.slug}`} className="group overflow-hidden rounded-3xl border border-[#0D326D]/10 bg-white shadow-xs">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={post.featuredImage} alt={post.title} fill sizes="33vw" className="object-cover transition group-hover:scale-105" />
              </div>
              <div className="p-6">
                <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">{post.category}</span>
                <h2 className="font-display mt-1 text-xl font-bold text-[#0D326D]">{post.title}</h2>
                <p className="mt-2 text-sm text-[#475569]">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
