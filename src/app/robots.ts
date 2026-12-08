import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.olivemountglobalschool.com';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin', '/crm', '/parent', '/teacher', '/student', '/finance', '/manager', '/login'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
