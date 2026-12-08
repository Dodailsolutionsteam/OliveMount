import { readDb } from '@/lib/db/store';
import { CmsPage, CmsSection } from '@/lib/types';

export function getCmsPage(slug: string): CmsPage | undefined {
  const db = readDb();
  return db.cmsPages.find((p) => p.slug === slug);
}

export function getCmsHero(slug: string, fallback: { eyebrow?: string; title: string; subtitle: string }) {
  const page = getCmsPage(slug);
  const hero = page?.sections.find((s) => s.type === 'hero' || s.order === 1);
  return {
    page,
    eyebrow: hero?.subtitle || fallback.eyebrow,
    title: hero?.title || page?.title || fallback.title,
    subtitle: hero?.body || fallback.subtitle,
  };
}

export function getCmsSection(page: CmsPage | undefined, idOrType: string): CmsSection | undefined {
  return page?.sections.find((s) => s.id === idOrType || s.type === idOrType);
}
