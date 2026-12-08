import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { JsonLd } from './JsonLd';

export interface CrumbItem {
  label: string;
  href: string;
}

export function Breadcrumbs({ items }: { items: CrumbItem[] }) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.olivemountglobalschool.com';
  const full = [{ label: 'Home', href: '/' }, ...items];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: full.map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: item.label,
            item: `${baseUrl}${item.href}`,
          })),
        }}
      />
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#475569]">
        {full.map((item, idx) => (
          <span key={item.href} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
            {idx === full.length - 1 ? (
              <span className="text-[#0D326D] font-semibold">{item.label}</span>
            ) : (
              <Link href={item.href} className="hover:text-[#0D326D] hover:underline">
                {item.label}
              </Link>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
