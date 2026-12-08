'use client';

import { motion } from 'framer-motion';
import { Breadcrumbs, CrumbItem } from '@/components/seo/Breadcrumbs';

export function PageHero({
  title,
  subtitle,
  eyebrow,
  crumbs,
}: {
  title: string;
  subtitle: string;
  eyebrow?: string;
  crumbs: CrumbItem[];
}) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-[#EEF4FB] via-[#F8FAFC] to-[#FFF7ED]/70 py-14 sm:py-18">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <Breadcrumbs items={crumbs} />
          {eyebrow && (
            <span className="mb-3 inline-block rounded-full bg-[#F97316]/12 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              {eyebrow}
            </span>
          )}
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0D326D] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {subtitle}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
