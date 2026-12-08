import type { Metadata } from 'next';
import { PageHero } from '@/components/public/PageHero';

export const metadata: Metadata = {
  title: 'Principal\'s Message',
  description: 'Read the Principal\'s message on balancing human values and modern technology at Olivemount Global School.',
};

export default function PrincipalMessagePage() {
  return (
    <>
      <PageHero
        eyebrow="Academic Leadership"
        title="Principal's Message"
        subtitle="Creating consequence-conscious citizens who balance human values, empathy, and modern technology."
        crumbs={[{ label: 'About Us', href: '/about' }, { label: 'Principal\'s Message', href: '/about/principal-message' }]}
      />
      <section className="mx-auto max-w-4xl px-4 py-14">
        <article className="space-y-5 rounded-3xl border border-[#0D326D]/10 bg-white p-8 text-base leading-relaxed text-[#475569] shadow-sm sm:p-10">
          <p className="font-display text-xl font-semibold text-[#0D326D]">Welcome to Olivemount Global School!</p>
          <p>
            On behalf of Olivemount Global School, we aim to provide an environment that unleashes and nurtures inner potential, creativity, leadership qualities, and interpersonal skills in every child while instilling timeless values.
          </p>
          <p>
            While technology has immensely accelerated modern life, when it comes to human elements—creative intelligence, attitudes, values, empathy, respect, and tolerance—technology has natural limits. Our sincere endeavour is to mould children so they harmonize essential human values with modern scientific and technological fluency.
          </p>
          <p>
            Driven by our 5-C&apos;s philosophy, we strive for excellence by preparing learners to become self-directed, realistic, and responsible decision-makers through strong collaboration among teachers, parents, and administrators.
          </p>
          <div className="border-t border-[#0D326D]/10 pt-4 text-sm">
            <p className="font-bold text-[#0D326D]">School Leadership</p>
            <p className="text-xs text-[#F97316]">Olivemount Global School, Attapur, Hyderabad</p>
          </div>
        </article>
      </section>
    </>
  );
}
