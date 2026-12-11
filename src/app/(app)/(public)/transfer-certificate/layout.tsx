import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Transfer Certificate (TC) Verification',
  description:
    'Verify issued CBSE Transfer Certificates online for Olivemount Global School, Attapur, Hyderabad (Affiliation No. 3630314).',
  alternates: { canonical: '/transfer-certificate' },
  openGraph: {
    title: 'Transfer Certificate Verification | Olivemount Global School, Attapur',
    description:
      'Search and verify official CBSE Transfer Certificates issued by Olivemount Global School.',
  },
};

export default function TransferCertificateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
