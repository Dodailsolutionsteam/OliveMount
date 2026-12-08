import type { NextConfig } from 'next';
import { withPayload } from '@payloadcms/next/withPayload';

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    unoptimized: false,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/home', destination: '/', permanent: true },
      { source: '/home-2', destination: '/', permanent: true },
      { source: '/about-us', destination: '/about', permanent: true },
      { source: '/our-story', destination: '/about', permanent: true },
      { source: '/our-team', destination: '/about/leadership', permanent: true },
      { source: '/vision-mission', destination: '/about/vision-mission', permanent: true },
      { source: '/vision-and-mission', destination: '/about/vision-mission', permanent: true },
      { source: '/principal-message', destination: '/about/principal-message', permanent: true },
      { source: '/principals-message', destination: '/about/principal-message', permanent: true },
      { source: '/curriculum', destination: '/academics', permanent: true },
      { source: '/curriculum-and-activities', destination: '/academics', permanent: true },
      { source: '/curriculum-and-activities-2', destination: '/academics', permanent: true },
      { source: '/faculty', destination: '/academics/faculty', permanent: true },
      { source: '/awards-achievement', destination: '/achievements', permanent: true },
      { source: '/awards-and-achievement', destination: '/achievements', permanent: true },
      { source: '/admission-procedure', destination: '/admissions', permanent: true },
      { source: '/admission-enquiry', destination: '/admissions/enquiry', permanent: true },
      { source: '/public-disclosure', destination: '/mandatory-disclosure', permanent: true },
      { source: '/mandatory-disclosure.html', destination: '/mandatory-disclosure', permanent: true },
      { source: '/frequently-asked-q', destination: '/faqs', permanent: true },
      { source: '/terms-of-use', destination: '/terms', permanent: true },
      { source: '/login.html', destination: '/login', permanent: true },
    ];
  },
};

export default withPayload(nextConfig);
