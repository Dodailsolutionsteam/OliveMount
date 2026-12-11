import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import '../globals.css';
import { PwaRegister } from '@/components/pwa/PwaRegister';
import { readDb } from '@/lib/db/store';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.olivemountglobalschool.com';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = readDb();
  const title = settings.seoTitle || 'Olivemount Global School | Best CBSE School in Attapur, Hyderabad';
  const description =
    settings.seoDescription ||
    'Olivemount Global School (CBSE Affiliation No. 3630314) in Nalanda Nagar, Attapur, Hyderabad. Nursery to Class XII holistic education powered by the 5-C Philosophy.';

  return {
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: '/',
    },
    title: {
      default: title,
      template: `%s | ${settings.schoolName}, Attapur`,
    },
    description,
    keywords: settings.seoKeywords,
    authors: [{ name: settings.schoolName, url: siteUrl }],
    creator: settings.schoolName,
    publisher: settings.schoolName,
    category: 'Education',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    manifest: '/manifest.webmanifest',
    verification: settings.googleSearchConsoleId
      ? { google: settings.googleSearchConsoleId }
      : undefined,
    icons: {
      icon: '/icons/icon-192.png',
      apple: '/icons/apple-touch-icon.png',
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: settings.schoolName,
      title,
      description,
      images: ['/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg'],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${settings.schoolName}, Attapur, Hyderabad`,
      description: `CBSE Affiliation No. ${settings.affiliationNo} — Admissions Open ${settings.academicYear} (Nursery to Grade XII).`,
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#0D326D',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings } = readDb();
  const ga4 = settings.ga4Id || process.env.NEXT_PUBLIC_GA4_ID;
  const gtm = settings.gtmId || process.env.NEXT_PUBLIC_GTM_ID;

  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-[#0D326D] selection:text-white">
        {children}
        <PwaRegister />
        {ga4 ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${ga4}');`}
            </Script>
          </>
        ) : null}
        {gtm ? (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
