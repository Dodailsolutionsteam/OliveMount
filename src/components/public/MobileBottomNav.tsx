'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  GraduationCap,
  Home,
  LayoutGrid,
  Phone,
  UserCircle2,
  X,
} from 'lucide-react';
import { GlobalSettings } from '@/lib/types';

const SHEET_SECTIONS = [
  {
    title: 'Explore School',
    links: [
      { label: 'About & Our Story', href: '/about' },
      { label: 'Leadership Team', href: '/about/leadership' },
      { label: "Vision, Mission & 5-C's", href: '/about/vision-mission' },
      { label: "Principal's Message", href: '/about/principal-message' },
      { label: 'Mandatory Disclosure', href: '/mandatory-disclosure' },
    ],
  },
  {
    title: 'Academics & Campus',
    links: [
      { label: 'NEP 2020 Curriculum', href: '/academics' },
      { label: 'Faculty Directory', href: '/academics/faculty' },
      { label: 'Facilities & Skill Labs', href: '/facilities' },
      { label: 'Achievements', href: '/achievements' },
      { label: 'Photo & Video Gallery', href: '/gallery' },
    ],
  },
  {
    title: 'Admissions & Info',
    links: [
      { label: 'Admission Procedure', href: '/admissions' },
      { label: 'Book a Campus Visit', href: '/admissions/visit' },
      { label: 'Transfer Certificate', href: '/transfer-certificate' },
      { label: 'News & Events', href: '/news-events' },
      { label: 'Contact & Map', href: '/contact' },
    ],
  },
];

export function MobileBottomNav({ settings }: { settings: GlobalSettings }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [moreOpen]);

  const tabs = [
    {
      label: 'Home',
      href: '/',
      icon: Home,
      active: pathname === '/',
    },
    {
      label: 'Academics',
      href: '/academics',
      icon: BookOpen,
      active:
        pathname.startsWith('/academics') ||
        pathname.startsWith('/facilities') ||
        pathname.startsWith('/achievements'),
    },
    {
      label: 'Enquire',
      href: '/admissions/enquiry',
      icon: GraduationCap,
      active: pathname.startsWith('/admissions'),
      highlight: true,
    },
    {
      label: 'Portals',
      href: '/login',
      icon: UserCircle2,
      active: pathname.startsWith('/login'),
    },
  ];

  return (
    <>
      {/* Slide-up Native Bottom Sheet / Responsive Popover for "Menu" */}
      <AnimatePresence>
        {moreOpen && (
          <div className="fixed inset-0 z-50">
            <motion.button
              type="button"
              aria-label="Close menu sheet"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%', opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              drag="y"
              dragConstraints={{ top: 0 }}
              dragElastic={{ top: 0, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 80 || info.velocity.y > 400) {
                  setMoreOpen(false);
                }
              }}
              className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-3xl bg-white px-5 pb-24 pt-3 shadow-2xl sm:inset-x-auto sm:bottom-24 sm:left-1/2 sm:max-h-[75vh] sm:w-[min(92vw,600px)] sm:-translate-x-1/2 sm:rounded-3xl sm:border sm:border-slate-200/80 sm:pb-6 sm:pt-5"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden" />
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                    {settings.schoolName}
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#0D326D]">
                    Quick Navigation
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 active:scale-95"
                  aria-label="Close navigation sheet"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#EEF4FB] px-3 py-3 text-xs font-bold text-[#0D326D] active:scale-[0.98]"
                >
                  <Phone className="h-4 w-4 text-[#F97316]" />
                  Call Campus
                </a>
                <Link
                  href="/admissions/visit"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#F97316] px-3 py-3 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
                >
                  Book Visit
                </Link>
              </div>

              <div className="space-y-4">
                {SHEET_SECTIONS.map((section) => (
                  <div key={section.title}>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {section.title}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {section.links.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMoreOpen(false)}
                            className={`flex min-h-[44px] items-center rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${
                              isActive
                                ? 'border-[#0D326D]/20 bg-[#EEF4FB] text-[#0D326D]'
                                : 'border-slate-100 bg-slate-50/70 text-slate-700'
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 100% Responsive Bottom Tab Bar (Full-width on mobile, Floating Dock on tablet & desktop) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(13,50,109,0.08)] backdrop-blur-lg transition-all sm:inset-x-auto sm:bottom-4 sm:left-1/2 sm:w-[min(92vw,600px)] sm:-translate-x-1/2 sm:rounded-2xl sm:border sm:pb-0 sm:shadow-[0_12px_40px_rgba(13,50,109,0.14)] lg:w-[min(90vw,640px)]"
      >
        <div className="mx-auto grid h-[68px] w-full grid-cols-5 items-center px-1.5 sm:h-16 sm:px-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={() => setMoreOpen(false)}
                className="group relative flex h-full min-h-[48px] flex-col items-center justify-center gap-1 select-none sm:flex-row sm:gap-2"
              >
                <motion.div
                  whileTap={{ scale: 0.88 }}
                  className={`relative flex items-center justify-center rounded-full px-3.5 py-1.5 transition-colors sm:px-3 sm:py-1.5 ${
                    tab.highlight
                      ? tab.active
                        ? 'bg-[#EA580C] text-white shadow-md shadow-orange-500/25'
                        : 'bg-[#F97316] text-white shadow-sm shadow-orange-500/20 group-hover:bg-[#EA580C]'
                      : tab.active
                        ? 'text-[#0D326D]'
                        : 'text-slate-500 group-hover:bg-slate-100/80 group-hover:text-[#0D326D]'
                  }`}
                >
                  {tab.active && !tab.highlight && (
                    <motion.span
                      layoutId="mobile-bottom-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#EEF4FB]"
                    />
                  )}
                  <Icon className="relative z-10 h-[18px] w-[18px] sm:h-4 sm:w-4" strokeWidth={tab.active || tab.highlight ? 2.4 : 2} />
                </motion.div>
                <span
                  className={`text-[11px] leading-none tracking-tight sm:text-xs ${
                    tab.highlight
                      ? 'font-bold text-[#EA580C]'
                      : tab.active
                        ? 'font-bold text-[#0D326D]'
                        : 'font-medium text-slate-500 group-hover:text-[#0D326D]'
                  }`}
                >
                  {tab.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className="group relative flex h-full min-h-[48px] flex-col items-center justify-center gap-1 select-none sm:flex-row sm:gap-2"
            aria-label="More Navigation"
            aria-expanded={moreOpen}
          >
            <motion.div
              whileTap={{ scale: 0.88 }}
              className={`relative flex items-center justify-center rounded-full px-3.5 py-1.5 transition-colors sm:px-3 sm:py-1.5 ${
                moreOpen
                  ? 'bg-[#EEF4FB] text-[#0D326D]'
                  : 'text-slate-500 group-hover:bg-slate-100/80 group-hover:text-[#0D326D]'
              }`}
            >
              <LayoutGrid className="h-[18px] w-[18px] sm:h-4 sm:w-4" strokeWidth={moreOpen ? 2.4 : 2} />
            </motion.div>
            <span
              className={`text-[11px] leading-none tracking-tight sm:text-xs ${
                moreOpen
                  ? 'font-bold text-[#0D326D]'
                  : 'font-medium text-slate-500 group-hover:text-[#0D326D]'
              }`}
            >
              Menu
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
