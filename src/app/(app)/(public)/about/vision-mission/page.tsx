import type { Metadata } from 'next';
import Image from 'next/image';
import { PageHero } from '@/components/public/PageHero';
import { FIVE_CS } from '@/lib/data/verified-school-data';

export const metadata: Metadata = {
  title: 'Vision, Mission & 5-C Philosophy',
  description: 'Explore Olivemount Global School\'s 5-C approach: Communication, Confidence, Creativity, Competency, and Character.',
};

export default function VisionMissionPage() {
  return (
    <>
      <PageHero
        eyebrow="Purpose & Aspiration"
        title="Vision, Mission & The 5-C's"
        subtitle="Every learner at Olivemount is moulded as a Global Citizen through Communication, Confidence, Creativity, Competency, and Character."
        crumbs={[{ label: 'About Us', href: '/about' }, { label: 'Vision & Mission', href: '/about/vision-mission' }]}
      />
      <section className="mx-auto max-w-7xl space-y-12 px-4 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Our Vision</p>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#0D326D]">Engineering Change for Good</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">
              Our endeavor is not only to empower adaptation to the rapidly changing world, but also to engineer the changes to be good. Every learner at OLIVEMOUNT is moulded as a &ldquo;GLOBAL CITIZEN&rdquo; through our 5-C&apos;s approach.
            </p>
          </div>
          <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Our Mission</p>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#0D326D]">Collaborative Holistic Growth</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#475569]">
              <li>• Creating a safe, caring, and pleasant environment for better learning.</li>
              <li>• Providing ample time and room for divergent thinking.</li>
              <li>• Providing opportunities for leadership to inculcate empathy and teamwork.</li>
              <li>• Stimulating a balanced and progressive learning experience.</li>
              <li>• Instilling the right values, attitudes, and righteousness in students.</li>
            </ul>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {FIVE_CS.map((c) => (
            <div key={c.key} className="rounded-2xl border border-[#0D326D]/10 bg-white p-6">
              <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-[#F8FAFC] p-2">
                <Image src={c.icon} alt={c.title} fill sizes="48px" className="object-contain p-1" />
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-[#0D326D]">{c.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{c.subtitle}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
