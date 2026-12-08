'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';

export interface HeroSlide {
  image: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

export function HeroSplitCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index] || slides[0];
  if (!current) return null;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-[#0D326D] text-white shadow-2xl">
      {/* Unobstructed Banner Image Frame */}
      <div className="relative aspect-[16/10] w-full bg-[#082046] sm:aspect-[16/9]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.image + index}
            initial={{ opacity: 0.4, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <Image
              src={current.image}
              alt={current.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle Top Badge */}
        <motion.div
          key={`badge-${index}`}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold text-[#0D326D] shadow-md"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#F97316]" />
          {current.badge}
        </motion.div>

        {/* Prev / Next Controls */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0D326D]/75 p-2 text-white backdrop-blur-xs transition hover:scale-105 hover:bg-[#F97316]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setIndex((i) => (i + 1) % slides.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0D326D]/75 p-2 text-white backdrop-blur-xs transition hover:scale-105 hover:bg-[#F97316]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Dedicated Royal Navy Caption & CTA Bar (Never Collides With Poster Portraits/Text) */}
      <div className="border-t border-white/10 bg-gradient-to-r from-[#082046] via-[#0D326D] to-[#14438E] px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h2 className="font-display truncate text-xl font-bold leading-snug text-white sm:text-2xl">
              {current.title}
            </h2>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-blue-100/90 sm:text-sm">
              {current.subtitle}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:scale-[1.03] hover:bg-[#EA580C]"
            >
              {current.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admissions/visit"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Calendar className="h-3.5 w-3.5" /> Book Visit
            </Link>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="mt-3 flex items-center justify-end gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.image + idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === index ? 'w-7 bg-[#F97316]' : 'w-2 bg-white/40 hover:bg-white'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
