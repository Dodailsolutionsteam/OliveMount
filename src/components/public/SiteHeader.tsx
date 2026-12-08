'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Menu, Phone, ShieldCheck, UserCircle2, X } from 'lucide-react';
import { GlobalSettings } from '@/lib/types';

const NAV_ITEMS = [
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'Our Story', href: '/about' },
      { label: 'Leadership Team', href: '/about/leadership' },
      { label: 'Vision, Mission & 5-C\'s', href: '/about/vision-mission' },
      { label: 'Principal\'s Message', href: '/about/principal-message' },
      { label: 'Mandatory Disclosure', href: '/mandatory-disclosure' },
    ],
  },
  {
    label: 'Academics',
    href: '/academics',
    children: [
      { label: 'NEP 2020 Curriculum', href: '/academics' },
      { label: 'Faculty Directory', href: '/academics/faculty' },
      { label: 'Facilities & Skill Labs', href: '/facilities' },
      { label: 'Achievements', href: '/achievements' },
    ],
  },
  {
    label: 'Admissions',
    href: '/admissions',
    children: [
      { label: 'Admission Procedure & Age', href: '/admissions' },
      { label: 'Online Enquiry', href: '/admissions/enquiry' },
      { label: 'Book a Campus Visit', href: '/admissions/visit' },
      { label: 'Transfer Certificate', href: '/transfer-certificate' },
      { label: 'FAQs', href: '/faqs' },
    ],
  },
  {
    label: 'Campus Life',
    href: '/gallery',
    children: [
      { label: 'Photo & Video Gallery', href: '/gallery' },
      { label: 'News & Events', href: '/news-events' },
      { label: 'Careers', href: '/careers' },
    ],
  },
  { label: 'Contact', href: '/contact' },
];

export function SiteHeader({
  settings,
  dynamicMenu = [],
}: {
  settings: GlobalSettings;
  dynamicMenu?: { label: string; href: string }[];
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems =
    dynamicMenu.length > 0
      ? dynamicMenu.slice(0, 6).map((m) => {
          const match = NAV_ITEMS.find((n) => n.href === m.href || n.label.toLowerCase() === m.label.toLowerCase());
          return match ? { ...match, label: m.label, href: m.href } : { label: m.label, href: m.href };
        })
      : NAV_ITEMS;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top Announcement & Quick Info Bar */}
      <div className="bg-[#0D326D] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 text-xs sm:px-8">
          <Link
            href={settings.announcementBarLink || '/admissions/enquiry'}
            className="flex min-w-0 items-center gap-2.5 font-medium transition hover:text-orange-200"
          >
            <span className="shrink-0 rounded-full bg-[#F97316] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {settings.admissionsOpen ? 'Admissions Open' : 'Update'}
            </span>
            <span className="truncate">{settings.announcementBarText}</span>
          </Link>
          <div className="hidden shrink-0 items-center gap-5 md:flex">
            <span className="inline-flex items-center gap-1.5 text-blue-100">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F97316]" />
              CBSE Aff. {settings.affiliationNo}
            </span>
            <a
              href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-orange-200"
            >
              <Phone className="h-3.5 w-3.5 text-[#F97316]" />
              {settings.primaryPhone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation — Generous Spacing & Zero Clutter */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3.5 sm:px-8 lg:py-4">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <Image
            src={settings.logoUrl}
            alt={`${settings.schoolName} Logo`}
            width={165}
            height={60}
            className="h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-11"
            priority
          />
          <div className="hidden border-l border-slate-200 pl-3 xl:block">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
              Attapur, Hyderabad
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              CBSE • Nursery – XII
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex xl:gap-4" aria-label="Primary Navigation">
          {navItems.map((item) =>
            item.children ? (
              <div key={item.label} className="group relative">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-[#0D326D]"
                >
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
                  <div className="w-60 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-[#EEF4FB] hover:text-[#0D326D]"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-[#0D326D]"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/admissions/enquiry"
              className="inline-flex items-center whitespace-nowrap rounded-full bg-[#F97316] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#EA580C]"
            >
              Enquire Now
            </Link>
          </motion.div>
          <div className="group relative">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0D326D] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#14438E]"
              >
                <UserCircle2 className="h-3.5 w-3.5" />
                Portals
                <ChevronDown className="h-3 w-3 opacity-75" />
              </Link>
            </motion.div>
            <div className="invisible absolute right-0 top-full pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
              <div className="w-56 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl">
                {[
                  { label: 'Parent Portal', href: '/login?portal=parent' },
                  { label: 'Teacher Portal', href: '/login?portal=teacher' },
                  { label: 'Principal & Management', href: '/login?portal=principal' },
                  { label: 'Student Hub', href: '/login?portal=student' },
                  { label: 'Admissions CRM', href: '/login?portal=crm' },
                  { label: 'Finance & Accounts', href: '/login?portal=finance' },
                  { label: 'Admin & CMS Studio', href: '/login?portal=admin' },
                ].map((p) => (
                  <Link
                    key={p.href}
                    href={p.href}
                    className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#EEF4FB] hover:text-[#0D326D]"
                  >
                    {p.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#0D326D] transition hover:bg-slate-50 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="space-y-3 px-5 py-4">
              {navItems.map((item) => (
                <div key={item.label} className="space-y-1">
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-2 py-1.5 text-sm font-bold text-[#0D326D]"
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <div className="ml-3 space-y-1 border-l border-slate-200 pl-3">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1 text-xs font-medium text-slate-600"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="grid grid-cols-2 gap-2.5 pt-3">
                <Link
                  href="/admissions/enquiry"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#F97316] py-2.5 text-center text-xs font-bold text-white"
                >
                  Enquire Now
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#0D326D] py-2.5 text-center text-xs font-bold text-white"
                >
                  Portals Login
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
