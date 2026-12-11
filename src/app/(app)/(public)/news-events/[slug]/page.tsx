import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/public/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { blogs, settings } = readDb();
  const post = blogs.find((b) => b.slug === slug);
  if (!post) {
    return { title: 'News & Events' };
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/news-events/${post.slug}` },
    openGraph: {
      type: 'article',
      title: `${post.title} | ${settings.schoolName}`,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      authors: [post.author],
      images: post.featuredImage ? [post.featuredImage] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: post.featuredImage ? [post.featuredImage] : undefined,
    },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { blogs } = readDb();
  const post = blogs.find((b) => b.slug === slug);
  if (!post) notFound();

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          image: post.featuredImage,
          datePublished: post.publishedAt,
          author: { '@type': 'Organization', name: post.author },
          publisher: {
            '@type': 'EducationalOrganization',
            name: 'Olivemount Global School',
          },
          mainEntityOfPage: `/news-events/${post.slug}`,
        }}
      />
      <PageHero
        eyebrow={post.category}
        title={post.title}
        subtitle={`Published by ${post.author} on ${post.publishedAt.slice(0, 10)}`}
        crumbs={[{ label: 'News & Events', href: '/news-events' }, { label: post.title, href: `/news-events/${post.slug}` }]}
      />
      <article className="mx-auto max-w-4xl space-y-6 px-4 py-14">
        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-[#0D326D]/10">
          <Image src={post.featuredImage} alt={post.title} fill sizes="100vw" className="object-cover" />
        </div>
        <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-8 text-base leading-relaxed text-[#475569]">
          <p>{post.content}</p>
          <div className="mt-8 border-t border-neutral-100 pt-4">
            <Link href="/news-events" className="text-sm font-semibold text-[#0D326D] hover:underline">← Back to All Updates</Link>
          </div>
        </div>
      </article>
    </>
  );
}
