import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Careers & Faculty Openings',
  description:
    'Join Olivemount Global School (CBSE Affiliation No. 3630314) in Attapur, Hyderabad. Apply for Pre-Primary, Home Room, Secondary, Senior Secondary, and HOD teaching positions.',
  alternates: { canonical: '/careers' },
  openGraph: {
    title: 'Careers & Faculty Openings | Olivemount Global School, Attapur',
    description:
      'Explore teaching and academic leadership openings at Olivemount Global School, Attapur, Hyderabad.',
  },
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
