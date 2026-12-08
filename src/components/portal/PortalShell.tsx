'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { SCHOOL_ASSETS } from '@/lib/data/verified-school-data';
import { SessionUser } from '@/lib/types';

export function PortalShell({
  user,
  title,
  subtitle,
  headerAction,
  onSearchChange,
  searchPlaceholder = 'Search banners, pages, modules...',
  children,
}: {
  user: SessionUser;
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  onSearchChange?: (q: string) => void;
  searchPlaceholder?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const navLinks = [
    { href: '/admin', label: 'Admin & CMS Studio', icon: Building2, show: user.roles.some((r) => ['super_admin', 'school_admin', 'content_editor', 'hr_manager'].includes(r)) },
    { href: '/payload-admin', label: 'Payload CMS Studio', icon: Sparkles, show: user.roles.some((r) => ['super_admin', 'school_admin', 'content_editor'].includes(r)) },
    { href: '/crm', label: 'Admissions CRM', icon: BarChart3, show: user.permissions.some((p) => p.startsWith('crm.')) },
    { href: '/manager', label: 'Management Desk', icon: LayoutDashboard, show: user.roles.some((r) => ['super_admin', 'school_admin', 'principal', 'manager', 'admissions_manager'].includes(r)) },
    { href: '/parent', label: 'Parent Portal', icon: Users, show: user.roles.some((r) => ['parent', 'super_admin', 'school_admin'].includes(r)) },
    { href: '/teacher', label: 'Teacher Portal', icon: BookOpen, show: user.roles.some((r) => ['teacher', 'principal', 'school_admin', 'super_admin'].includes(r)) },
    { href: '/student', label: 'Student Hub', icon: GraduationCap, show: user.roles.some((r) => ['student', 'super_admin'].includes(r)) },
    { href: '/finance', label: 'Fees & Finance', icon: CreditCard, show: user.permissions.includes('finance.read') },
    { href: '/admin?tab=migration', label: 'Migration & Sync', icon: FileText, show: user.permissions.includes('cms.migration.review') },
  ].filter((n) => n.show);

  const initials = user.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'OM';

  const portalIdentity =
    pathname.startsWith('/parent')
      ? 'PARENT PORTAL'
      : pathname.startsWith('/teacher')
        ? 'TEACHER PORTAL'
        : pathname.startsWith('/manager')
          ? 'PRINCIPAL & MANAGEMENT PORTAL'
          : pathname.startsWith('/student')
            ? 'STUDENT HUB'
            : pathname.startsWith('/crm')
              ? 'ADMISSIONS CRM'
              : pathname.startsWith('/finance')
                ? 'FINANCE & FEES PORTAL'
                : 'ADMIN & CMS PORTAL';

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const SidebarBody = () => (
    <div className="flex h-full flex-col bg-[#0D326D] text-white">
      {/* Logo Card */}
      <div className="p-4 pb-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 shadow-sm transition hover:shadow"
        >
          <Image
            src={SCHOOL_ASSETS.logoPrimary}
            alt="Olivemount Global School"
            width={150}
            height={40}
            className="h-9 w-auto object-contain"
          />
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-blue-100/90 transition hover:bg-white/10 hover:text-white"
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>Public Website</span>
          <ExternalLink className="ml-auto h-3 w-3 opacity-60" />
        </Link>

        <div className="my-2 border-t border-white/10" />

        {navLinks.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href.split('?')[0] && !item.href.includes('?');
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] transition ${
                active
                  ? 'bg-[#F97316] font-semibold text-white shadow-md shadow-orange-950/30'
                  : 'font-medium text-blue-100/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Campus Thumbnail & Sign Out */}
      <div className="mt-auto space-y-2.5 p-3">
        <div className="relative h-24 overflow-hidden rounded-xl border border-white/15">
          <Image
            src={SCHOOL_ASSETS.heroCampus}
            alt="Olivemount Attapur Campus"
            fill
            className="object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D326D] via-[#0D326D]/30 to-transparent" />
          <div className="absolute bottom-2 left-2.5 right-2.5">
            <p className="text-[11px] font-bold text-white">Attapur Campus</p>
            <p className="text-[10px] text-blue-100/90">CBSE Code: 3630314</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-blue-100 transition hover:bg-red-500/80 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 shadow-xl lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarBody />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0 shadow-2xl">
            <SidebarBody />
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-slate-900/50 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <div className="relative hidden w-full max-w-md sm:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  onSearchChange?.(e.target.value);
                }}
                placeholder={searchPlaceholder}
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-700 outline-hidden transition focus:border-[#0D326D] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/crm"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              title="Notifications & Enquiries"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                3
              </span>
            </Link>

            <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4F46E5] text-xs font-bold text-white">
                {initials}
              </span>
              <div className="hidden text-left sm:block">
                <p className="max-w-[140px] truncate text-xs font-bold text-slate-800">{user.fullName}</p>
                <p className="text-[10px] uppercase tracking-wide text-slate-500">{user.roles[0]?.replace(/_/g, ' ')}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 sm:inline-flex"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Hero Banner Card + Workspace Content */}
        <main className="flex-1 space-y-5 p-4 sm:p-6">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-r from-[#EEF4FB] via-[#F7FAFD] to-white p-5 shadow-xs sm:px-7 sm:py-6">
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 sm:block">
              <Image
                src={SCHOOL_ASSETS.heroCampus}
                alt="Campus"
                fill
                className="object-cover object-center opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#EEF4FB] via-[#F7FAFD]/75 to-transparent" />
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F97316] text-white shadow-md shadow-orange-500/20">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#0D326D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {portalIdentity}
                  </span>
                  <h1 className="font-display mt-1 text-xl font-bold text-[#0D326D] sm:text-2xl">{title}</h1>
                  {subtitle && <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">{subtitle}</p>}
                </div>
              </div>

              {headerAction ? (
                <div className="shrink-0">{headerAction}</div>
              ) : (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#EA580C]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> View Live Site
                </Link>
              )}
            </div>
          </div>

          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white py-2 lg:hidden">
        {navLinks.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href.split('?')[0];
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
                active ? 'text-[#0D326D]' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
