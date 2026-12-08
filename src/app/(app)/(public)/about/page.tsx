import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageHero } from '@/components/public/PageHero';
import { getCmsHero, getCmsSection } from '@/lib/cms/server-page';
import { SCHOOL_ASSETS } from '@/lib/data/verified-school-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us & Our Story',
  description: 'Discover the founding story and educational philosophy of Olivemount Global School in Nalanda Nagar, Attapur, Hyderabad.',
};

export default function AboutPage() {
  const hero = getCmsHero('/about', {
    eyebrow: 'About Olivemount',
    title: 'Our Story & Educational Heritage',
    subtitle: 'The aim of education is not merely the accumulation of facts, but the formation of character and value-driven global citizens.',
  });
  const story = getCmsSection(hero.page, 'about-story');

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'About Us', href: '/about' }]}
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-12">
        <div className="space-y-5 text-base leading-relaxed text-[#475569] lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-[#0D326D]">{story?.title || 'Values at the Core of Learning'}</h2>
          <p>{story?.body || 'Education in India has long been a subject of thoughtful discussion among scholars and visionaries. In the midst of changing systems and growing expectations, one truth remains constant: values must stand at the core of learning.'}</p>
          <p>
            OLIVEMOUNT was founded by a collective of like-minded educators and institution builders who believed that education should shape not only intelligent minds, but responsible individuals. Located in Nalanda Nagar, Attapur, Hyderabad, the school is affiliated to CBSE (Affiliation No. 3630314, School Code 57838) offering classes from Nursery to Grade XII.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/about/leadership" className="rounded-xl bg-[#0D326D] px-5 py-2.5 text-sm font-semibold text-white">Founding Team</Link>
            <Link href="/about/vision-mission" className="rounded-xl border border-[#0D326D]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#0D326D]">Vision &amp; 5-C&apos;s</Link>
            <Link href="/about/principal-message" className="rounded-xl border border-[#0D326D]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#0D326D]">Principal&apos;s Message</Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#0D326D]/10 shadow-lg lg:col-span-5">
          <Image src={SCHOOL_ASSETS.heroCampus} alt="Olivemount Campus Attapur" fill sizes="50vw" className="object-cover" />
        </div>
      </section>
    </>
  );
}
