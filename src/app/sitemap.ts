import type { MetadataRoute } from 'next';
import { readDb } from '@/lib/db/store';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.olivemountglobalschool.com';
  const db = readDb();

  const staticRoutes = [
    '/',
    '/about',
    '/about/leadership',
    '/about/vision-mission',
    '/about/principal-message',
    '/academics',
    '/academics/faculty',
    '/facilities',
    '/achievements',
    '/news-events',
    '/gallery',
    '/admissions',
    '/admissions/enquiry',
    '/admissions/visit',
    '/mandatory-disclosure',
    '/transfer-certificate',
    '/careers',
    '/faqs',
    '/contact',
    '/privacy-policy',
    '/terms',
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '/' ? 'daily' : 'weekly',
    priority: route === '/' ? 1.0 : route.startsWith('/admissions') ? 0.9 : 0.8,
  }));

  for (const post of db.blogs.filter((b) => b.status === 'published')) {
    entries.push({
      url: `${baseUrl}/news-events/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  for (const page of db.cmsPages.filter((p) => p.status === 'published' && p.slug.startsWith('/p/'))) {
    entries.push({
      url: `${baseUrl}${page.slug}`,
      lastModified: new Date(page.updatedAt || Date.now()),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  return entries;
}
