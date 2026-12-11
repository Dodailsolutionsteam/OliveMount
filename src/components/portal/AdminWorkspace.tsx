'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Check,
  ExternalLink,
  FileCheck2,
  FileText,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  List,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Newspaper,
  PhoneCall,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  Users,
  Video,
  X,
} from 'lucide-react';
import { ADMIN_MODULE_DEFS } from '@/lib/cms/admin-modules';
import { SCHOOL_ASSETS } from '@/lib/data/verified-school-data';
import { AdminModulesPanel } from './AdminModulesPanel';
import { CmsStudio } from './CmsStudio';
import { LiveChatTakeoverPanel } from './LiveChatTakeoverPanel';
import {
  AuditLog,
  BlogPost,
  CmsPage,
  DiscrepancyItem,
  GlobalSettings,
  MediaAsset,
  MessageLogItem,
  RoleCode,
  SessionUser,
  Student,
} from '@/lib/types';

interface AdminPayload {
  settings: GlobalSettings;
  users: { id: string; fullName: string; email: string; roles: RoleCode[]; isActive: boolean }[];
  students: Student[];
  auditLogs: AuditLog[];
  messageLogs: MessageLogItem[];
}

interface CmsPayload {
  pages: CmsPage[];
  blogs: BlogPost[];
  media: MediaAsset[];
  faqs: { id: string; category: string; question: string; answer: string; isPublished: boolean }[];
  testimonials: { id: string; authorName: string; relation: string; quote: string; rating: number; isPublished: boolean }[];
  discrepancies: DiscrepancyItem[];
}

function getModuleIcon(slug: string) {
  if (slug.includes('banner') || slug.includes('home_images') || slug.includes('gallery') || slug.includes('galleries') || slug.includes('media')) return ImageIcon;
  if (slug.includes('video')) return Video;
  if (slug.includes('event')) return Calendar;
  if (slug.includes('award')) return Trophy;
  if (slug.includes('team') || slug.includes('faculty') || slug.includes('faculties') || slug.includes('staff')) return Users;
  if (slug.includes('faq')) return HelpCircle;
  if (slug.includes('blog') || slug.includes('update') || slug.includes('content')) return Newspaper;
  if (slug.includes('career')) return Briefcase;
  if (slug.includes('contact')) return PhoneCall;
  if (slug.includes('testimonial')) return MessageSquareQuote;
  if (slug.includes('cert') || slug.includes('doc') || slug.includes('transfer')) return FileCheck2;
  if (slug.includes('result') || slug.includes('academic') || slug.includes('year')) return GraduationCap;
  if (slug.includes('facilit') || slug.includes('infra')) return Building2;
  if (slug.includes('menu')) return List;
  return FolderKanban;
}

export function AdminWorkspace({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [view, setView] = useState<'dashboard' | 'module' | 'cms' | 'seo' | 'edtech' | 'settings' | 'migration' | 'users' | 'students' | 'audit'>('dashboard');
  const [activeModuleSlug, setActiveModuleSlug] = useState('banners');
  const [triggerAddCounter, setTriggerAddCounter] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');

  const [admin, setAdmin] = useState<AdminPayload | null>(null);
  const [cms, setCms] = useState<CmsPayload | null>(null);
  const [teachersCount, setTeachersCount] = useState(10);
  const [enquiriesCount, setEnquiriesCount] = useState(0);
  const [overdueCount, setOverdueCount] = useState(0);
  const [unassignedCount, setUnassignedCount] = useState(0);
  const [conversionPct, setConversionPct] = useState(0);
  const [settingsForm, setSettingsForm] = useState<GlobalSettings | null>(null);
  const [msg, setMsg] = useState('');

  async function resetUserPassword(userId: string, fullName: string) {
    const newPassword = window.prompt(`Enter a new password (min 8 chars) for ${fullName}:`);
    if (!newPassword || newPassword.length < 8) return;
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUserId: userId, newPassword }),
    });
    const j = await res.json();
    setMsg(j.ok ? j.message : j.error || 'Could not reset password.');
  }

  async function load() {
    const [aRes, cRes, facRes, crmRes] = await Promise.all([
      fetch('/api/erp/admin'),
      fetch('/api/cms'),
      fetch('/api/admin-modules/faculties'),
      fetch('/api/crm/analytics'),
    ]);
    const [aJson, cJson, facJson, crmJson] = await Promise.all([
      aRes.json(),
      cRes.json(),
      facRes.json(),
      crmRes.json(),
    ]);
    if (aJson.ok) {
      setAdmin(aJson.data);
      setSettingsForm(aJson.data.settings);
    }
    if (cJson.ok) setCms(cJson.data);
    if (facJson.ok && Array.isArray(facJson.data)) setTeachersCount(facJson.data.length);
    if (crmJson.ok && crmJson.data) {
      setEnquiriesCount(crmJson.data.totalEnquiries ?? 0);
      setOverdueCount(crmJson.data.overdueFollowups ?? 0);
      setUnassignedCount(crmJson.data.unassignedCount ?? 0);
      setConversionPct(crmJson.data.conversionRatePct ?? 0);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsForm) return;
    const res = await fetch('/api/erp/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsForm),
    });
    const j = await res.json();
    setMsg(j.ok ? 'Global settings saved and published to website.' : j.error || 'Failed');
    await load();
  }

  async function resolveDiscrepancy(id: string, status: 'approved' | 'rejected') {
    await fetch('/api/cms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'resolve_discrepancy', id, status }),
    });
    setMsg(`Discrepancy ${status}.`);
    await load();
  }

  async function runSyncCheck() {
    const res = await fetch('/api/cms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'run_sync_check' }),
    });
    const j = await res.json();
    if (j.ok) setMsg(j.data.summary);
    await load();
  }

  const activeModuleDef = useMemo(
    () => ADMIN_MODULE_DEFS.find((m) => m.slug === activeModuleSlug) || ADMIN_MODULE_DEFS[0],
    [activeModuleSlug]
  );

  const filteredModules = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return ADMIN_MODULE_DEFS;
    return ADMIN_MODULE_DEFS.filter(
      (m) => m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q)
    );
  }, [sidebarSearch]);

  const initials =
    user.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'OM';

  const heroTitle =
    view === 'module'
      ? activeModuleDef.label
      : view === 'dashboard'
        ? 'Dashboard Overview'
        : view === 'cms'
          ? 'Visual Page Builder & Blogs'
          : view === 'seo'
            ? 'Local SEO, AEO, GEO & Google Integrations'
            : view === 'edtech'
              ? 'EdTech Tools, MyClassroom & Remote Classes'
              : view === 'settings'
              ? 'Global School Settings'
              : view === 'migration'
                ? 'Migration & Discrepancies'
                : view === 'users'
                  ? 'Users & 13-Role RBAC'
                  : view === 'students'
                    ? 'Student Registry'
                    : 'Audit & Message Logs';

  const heroSubtitle =
    view === 'module'
      ? `Manage ${activeModuleDef.label.toLowerCase()} and live website content (${activeModuleDef.group})`
      : '100% dynamic school website, CMS, and operations control center';

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0D326D] text-white">
      {/* White Logo Card */}
      <div className="p-4 pb-3">
        <Link
          href="/"
          className="flex items-center justify-center rounded-xl bg-white px-3 py-2.5 shadow-sm transition hover:shadow"
        >
          <Image
            src={SCHOOL_ASSETS.logoPrimary}
            alt="Olivemount Global School"
            width={155}
            height={56}
            className="h-9 w-auto object-contain"
          />
        </Link>
      </div>

      {/* Single Unified Sidebar Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-1">
        <button
          type="button"
          onClick={() => {
            setView('dashboard');
            setMobileMenuOpen(false);
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13px] transition ${
            view === 'dashboard'
              ? 'bg-[#F97316] font-semibold text-white shadow-md shadow-orange-950/30'
              : 'font-medium text-blue-100/90 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setView('cms');
            setMobileMenuOpen(false);
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-[13px] transition ${
            view === 'cms'
              ? 'bg-[#F97316] font-semibold text-white shadow-md shadow-orange-950/30'
              : 'font-medium text-blue-100/90 hover:bg-white/10 hover:text-white'
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span className="truncate">Blocks &amp; Page Builder</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setView('seo');
            setMobileMenuOpen(false);
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-[13px] transition ${
            view === 'seo'
              ? 'bg-[#F97316] font-semibold text-white shadow-md shadow-orange-950/30'
              : 'font-medium text-blue-100/90 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span className="truncate">SEO, AEO, GEO &amp; Google</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setView('edtech');
            setMobileMenuOpen(false);
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-[13px] transition ${
            view === 'edtech'
              ? 'bg-[#F97316] font-semibold text-white shadow-md shadow-orange-950/30'
              : 'font-medium text-blue-100/90 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Video className="h-4 w-4 shrink-0" />
          <span className="truncate">MyClassroom &amp; Remote</span>
        </button>

        {filteredModules.map((mod) => {
          const Icon = getModuleIcon(mod.slug);
          const active = view === 'module' && activeModuleSlug === mod.slug;
          return (
            <button
              key={mod.slug}
              type="button"
              onClick={() => {
                setView('module');
                setActiveModuleSlug(mod.slug);
                setMobileMenuOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-[13px] transition ${
                active
                  ? 'bg-[#F97316] font-semibold text-white shadow-md shadow-orange-950/30'
                  : 'font-medium text-blue-100/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0 opacity-85" />
              <span className="truncate">{mod.label}</span>
            </button>
          );
        })}

        <div className="my-2 border-t border-white/10" />

        <Link
          href="/crm"
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-medium text-blue-100/90 transition hover:bg-white/10 hover:text-white"
        >
          <BarChart3 className="h-4 w-4 shrink-0" />
          <span className="truncate">Admissions Enquiry</span>
          <ExternalLink className="ml-auto h-3 w-3 opacity-60" />
        </Link>
        <Link
          href="/crm"
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-medium text-blue-100/90 transition hover:bg-white/10 hover:text-white"
        >
          <Mail className="h-4 w-4 shrink-0" />
          <span className="truncate">Enquiry Details</span>
          <ExternalLink className="ml-auto h-3 w-3 opacity-60" />
        </Link>
      </nav>

      {/* Bottom Campus Thumbnail */}
      <div className="mt-auto space-y-2 p-3">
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
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] text-slate-900">
      {/* Desktop Single Navy Sidebar */}
      <aside className="hidden w-64 shrink-0 shadow-xl lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0 shadow-2xl">
            <SidebarContent />
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-slate-900/50 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top White Header */}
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

            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search banners, pages, modules..."
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-700 outline-hidden transition focus:border-[#0D326D] focus:bg-white"
              />
            </div>

            {/* Quick System Tools */}
            <div className="hidden items-center gap-1.5 xl:flex">
              <button
                type="button"
                onClick={() => setView('cms')}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  view === 'cms' ? 'bg-[#0D326D] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Page Builder (21)
              </button>
              <button
                type="button"
                onClick={() => setView('seo')}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  view === 'seo' ? 'bg-[#0D326D] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                SEO / AEO / GEO
              </button>
              <button
                type="button"
                onClick={() => setView('settings')}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  view === 'settings' ? 'bg-[#0D326D] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Settings
              </button>
              <Link
                href="/payload-admin"
                className="inline-flex items-center gap-1 rounded-full bg-[#EEF4FB] px-3 py-1.5 text-xs font-semibold text-[#0D326D] hover:bg-blue-100"
              >
                <Sparkles className="h-3 w-3 text-[#F97316]" /> Payload Studio
              </Link>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Live Site <ExternalLink className="h-3 w-3" />
              </Link>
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

            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4F46E5] text-xs font-bold text-white">
                {initials}
              </span>
              <span className="hidden max-w-[120px] truncate text-xs font-bold text-slate-800 sm:inline">
                Admin
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 space-y-5 p-4 sm:p-6">
          {/* Hero Banner Card matching reference design */}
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
                  <ImageIcon className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-bold text-[#0D326D] sm:text-2xl">{heroTitle}</h1>
                  <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">{heroSubtitle}</p>
                </div>
              </div>

              {view === 'module' ? (
                <button
                  type="button"
                  onClick={() => setTriggerAddCounter((c) => c + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#EA580C]"
                >
                  <Plus className="h-4 w-4" /> Add {activeModuleDef.label.replace(/s$/, '')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setView('module')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#EA580C]"
                >
                  Manage Modules (37)
                </button>
              )}
            </div>
          </div>

          {msg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
              {msg}
            </div>
          )}

          {/* DASHBOARD OVERVIEW */}
          {view === 'dashboard' && admin && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  { label: 'Total Students', val: `${admin.students.length}`, sub: 'Enrolled in SIS & Portals', onClick: () => setView('students') },
                  { label: 'Total Teachers', val: `${teachersCount}`, sub: 'Active Faculty & Specialists', onClick: () => { setActiveModuleSlug('faculties'); setView('module'); } },
                  { label: 'Admissions Leads', val: `${enquiriesCount}`, sub: '16-Stage School CRM', onClick: () => router.push('/crm') },
                  { label: 'Dynamic Pages', val: `${cms?.pages.length || 21}`, sub: 'WordPress Block Builder', onClick: () => setView('cms') },
                  { label: 'CMS Modules', val: `${ADMIN_MODULE_DEFS.length}`, sub: '100% Admin Controlled', onClick: () => { setActiveModuleSlug('banners'); setView('module'); } },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={card.onClick}
                    className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#0D326D]/30 hover:shadow-md"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#F97316]">{card.label}</p>
                    <p className="font-display mt-2 text-3xl font-bold text-[#0D326D]">{card.val}</p>
                    <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4">
                {[
                  { id: 'cms', label: 'WordPress Block & Page Builder', icon: BookOpen },
                  { id: 'seo', label: 'Local SEO, AEO, GEO & Google', icon: Sparkles },
                  { id: 'settings', label: 'Global School Settings', icon: Settings },
                  { id: 'migration', label: 'Migration & Discrepancies', icon: RefreshCw },
                  { id: 'users', label: 'Users & RBAC', icon: Users },
                  { id: 'students', label: 'Student Registry', icon: GraduationCap },
                  { id: 'audit', label: 'Audit & Message Logs', icon: Shield },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setView(t.id as typeof view)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0D326D] transition hover:bg-[#0D326D] hover:text-white"
                    >
                      <Icon className="h-3.5 w-3.5" /> {t.label}
                    </button>
                  );
                })}
                <Link href="/crm" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0D326D] hover:bg-[#0D326D] hover:text-white">
                  <BarChart3 className="h-3.5 w-3.5" /> Admissions CRM
                </Link>
                <Link href="/manager" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0D326D] hover:bg-[#0D326D] hover:text-white">
                  <LayoutDashboard className="h-3.5 w-3.5" /> Management Portal
                </Link>
                <Link href="/finance" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0D326D] hover:bg-[#0D326D] hover:text-white">
                  <Award className="h-3.5 w-3.5" /> Finance Portal
                </Link>
              </div>

              {/* Smart Executive Alerts & Recent Activity */}
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="font-display text-base font-bold text-[#0D326D]">Smart School Attention Queue</h3>
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between rounded-xl bg-amber-50 px-3.5 py-2.5 text-amber-900">
                      <span>Overdue Admissions Follow-ups</span>
                      <Link href="/crm" className="font-bold underline">{overdueCount} leads →</Link>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-sky-50 px-3.5 py-2.5 text-sky-900">
                      <span>Unassigned New Enquiries</span>
                      <Link href="/crm" className="font-bold underline">{unassignedCount} unassigned →</Link>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 text-emerald-900">
                      <span>Admissions Conversion Rate</span>
                      <span className="font-bold">{conversionPct}%</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="font-display text-base font-bold text-[#0D326D]">Recent System Activity</h3>
                  <div className="mt-3 space-y-2 text-xs">
                    {admin.auditLogs.slice(0, 3).map((a) => (
                      <div key={a.id} className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                        <span className="font-bold text-[#0D326D]">{a.action}</span>
                        <p className="mt-0.5 truncate text-slate-600">{a.actorName} — {a.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* LOCAL SEO, AEO, GEO & GOOGLE INTEGRATIONS */}
          {view === 'seo' && settingsForm && (
            <form onSubmit={saveSettings} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0D326D]">Local SEO, AEO, GEO &amp; Google Ecosystem</h2>
                  <p className="text-xs text-slate-500">Connect Google Analytics 4, Google Search Console, Google Business Profile, and control AI Search (AEO/GEO).</p>
                </div>
                <a href="/llms.txt" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FB] px-4 py-2 text-xs font-bold text-[#0D326D] hover:bg-blue-100">
                  View Live /llms.txt <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Google Analytics 4 (GA4 Measurement ID)</label>
                  <input placeholder="G-XXXXXXXXXX" value={settingsForm.ga4Id || ''} onChange={(e) => setSettingsForm({ ...settingsForm, ga4Id: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Google Tag Manager (GTM ID)</label>
                  <input placeholder="GTM-XXXXXXX" value={settingsForm.gtmId || ''} onChange={(e) => setSettingsForm({ ...settingsForm, gtmId: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Google Search Console Verification Code</label>
                  <input placeholder="google-site-verification token" value={settingsForm.googleSearchConsoleId || ''} onChange={(e) => setSettingsForm({ ...settingsForm, googleSearchConsoleId: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Google My Business Profile URL</label>
                  <input placeholder="https://maps.google.com/?q=..." value={settingsForm.googleMyBusinessUrl || ''} onChange={(e) => setSettingsForm({ ...settingsForm, googleMyBusinessUrl: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Google Place ID (Local SEO)</label>
                  <input placeholder="ChIJ..." value={settingsForm.googlePlaceId || ''} onChange={(e) => setSettingsForm({ ...settingsForm, googlePlaceId: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Meta Pixel ID</label>
                  <input placeholder="123456789012345" value={settingsForm.metaPixelId || ''} onChange={(e) => setSettingsForm({ ...settingsForm, metaPixelId: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Local SEO Default Meta Title</label>
                  <input value={settingsForm.seoTitle || ''} onChange={(e) => setSettingsForm({ ...settingsForm, seoTitle: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Local SEO Meta Description</label>
                  <textarea rows={2} value={settingsForm.seoDescription || ''} onChange={(e) => setSettingsForm({ ...settingsForm, seoDescription: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Local SEO Keywords</label>
                  <input value={settingsForm.seoKeywords || ''} onChange={(e) => setSettingsForm({ ...settingsForm, seoKeywords: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">AEO (Answer Engine Optimization) Featured Snippet Summary</label>
                  <textarea rows={2} value={settingsForm.aeoFaqSummary || ''} onChange={(e) => setSettingsForm({ ...settingsForm, aeoFaqSummary: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D326D]">GEO (Generative Engine Optimization — AI Citation Summary for /llms.txt)</label>
                  <textarea rows={3} value={settingsForm.geoSummary || ''} onChange={(e) => setSettingsForm({ ...settingsForm, geoSummary: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
              </div>

              <button type="submit" className="rounded-full bg-[#F97316] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#EA580C]">
                Save &amp; Publish SEO / AEO / GEO &amp; Google Settings
              </button>
            </form>
          )}

          {/* EDTECH TOOLS, MYCLASSROOM & REMOTE CLASSES */}
          {view === 'edtech' && settingsForm && (
            <form onSubmit={saveSettings} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0D326D]">Third-Party EdTech &amp; Remote Classrooms</h2>
                <p className="text-xs text-slate-500">Connect MyClassroom, Google Classroom, and Live Virtual Classes (Google Meet / Zoom / Teams) across Teacher, Student, and Parent portals.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#0D326D]">
                    <input type="checkbox" checked={Boolean(settingsForm.myClassroomEnabled)} onChange={(e) => setSettingsForm({ ...settingsForm, myClassroomEnabled: e.target.checked })} />
                    Enable MyClassroom Integration
                  </label>
                  <input
                    placeholder="https://myclassroom.digital/"
                    value={settingsForm.myClassroomUrl || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, myClassroomUrl: e.target.value })}
                    className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#0D326D]">
                    <input type="checkbox" checked={Boolean(settingsForm.googleClassroomEnabled)} onChange={(e) => setSettingsForm({ ...settingsForm, googleClassroomEnabled: e.target.checked })} />
                    Enable Google Classroom Sync
                  </label>
                  <p className="mt-2 text-[11px] text-slate-500">Syncs assignments and class streams with Google Workspace for Education.</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4 sm:col-span-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#0D326D]">
                    <input type="checkbox" checked={Boolean(settingsForm.remoteClassesEnabled)} onChange={(e) => setSettingsForm({ ...settingsForm, remoteClassesEnabled: e.target.checked })} />
                    Enable Live Remote Classes (Virtual Classroom)
                  </label>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <select
                      value={settingsForm.remoteClassProvider || 'Google Meet'}
                      onChange={(e) => setSettingsForm({ ...settingsForm, remoteClassProvider: e.target.value as GlobalSettings['remoteClassProvider'] })}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    >
                      <option value="Google Meet">Google Meet</option>
                      <option value="Zoom">Zoom Education</option>
                      <option value="Microsoft Teams">Microsoft Teams</option>
                      <option value="MyClassroom Live">MyClassroom Live</option>
                    </select>
                    <input
                      placeholder="Default Meeting / Classroom Join URL"
                      value={settingsForm.remoteClassDefaultUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, remoteClassDefaultUrl: e.target.value })}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>
              <button type="submit" className="rounded-full bg-[#F97316] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#EA580C]">
                Save EdTech &amp; Remote Class Settings
              </button>
            </form>
          )}

          {/* ACTIVE MODULE DATATABLE (Single Sidebar Mode) */}
          {view === 'module' && (
            <AdminModulesPanel
              controlledSlug={activeModuleSlug}
              hideSidebar
              externalTriggerAdd={triggerAddCounter}
            />
          )}

          {/* GLOBAL SETTINGS */}
          {view === 'settings' && settingsForm && (
            <form onSubmit={saveSettings} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#0D326D]">Global School &amp; Website Configuration</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">School Name</label>
                  <input value={settingsForm.schoolName} onChange={(e) => setSettingsForm({ ...settingsForm, schoolName: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Academic Year</label>
                  <input value={settingsForm.academicYear} onChange={(e) => setSettingsForm({ ...settingsForm, academicYear: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Primary Admissions Phone</label>
                  <input value={settingsForm.primaryPhone} onChange={(e) => setSettingsForm({ ...settingsForm, primaryPhone: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Official Email</label>
                  <input value={settingsForm.email} onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Top Announcement Bar Text</label>
                  <input value={settingsForm.announcementBarText} onChange={(e) => setSettingsForm({ ...settingsForm, announcementBarText: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Campus Address</label>
                  <input value={settingsForm.address} onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#0D326D]">
                <input type="checkbox" checked={settingsForm.admissionsOpen} onChange={(e) => setSettingsForm({ ...settingsForm, admissionsOpen: e.target.checked })} />
                Admissions Open Badge Active on Website
              </label>
              <button type="submit" className="rounded-full bg-[#F97316] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#EA580C]">
                Save Global Settings
              </button>
            </form>
          )}

          {/* CMS PAGE BUILDER, BLOGS, MEDIA & FAQS */}
          {view === 'cms' && cms && (
            <CmsStudio
              pages={cms.pages}
              blogs={cms.blogs}
              media={cms.media}
              faqs={cms.faqs}
              testimonials={cms.testimonials}
              onRefresh={load}
              onNotify={(m) => setMsg(m)}
            />
          )}

          {/* MIGRATION & DISCREPANCY QUEUE */}
          {view === 'migration' && cms && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0D326D]">Website Content Sync &amp; Discrepancy Approval Queue</h2>
                  <p className="text-xs text-slate-500">Imported changes never overwrite live school facts without management approval.</p>
                </div>
                <button type="button" onClick={runSyncCheck} className="inline-flex items-center gap-1.5 rounded-full bg-[#0D326D] px-4 py-2 text-xs font-semibold text-white">
                  <RefreshCw className="h-3.5 w-3.5" /> Run Sync Diff Check
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {cms.discrepancies.map((d) => (
                  <div key={d.id} className="rounded-xl border border-slate-200 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#0D326D]">{d.field}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${d.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : d.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                        {d.status}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">• olivemountglobalschool.com: {d.domainA}</p>
                    <p className="text-slate-600">• olivemountschool.com: {d.domainB}</p>
                    <p className="text-slate-600">• olivemountschool.in: {d.domainC}</p>
                    <p className="mt-2 font-semibold text-[#F97316]">Recommended: {d.recommendedValue}</p>
                    {d.status === 'pending' && (
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => resolveDiscrepancy(d.id, 'approved')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white">
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button type="button" onClick={() => resolveDiscrepancy(d.id, 'rejected')} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-700">
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* USERS & RBAC */}
          {view === 'users' && admin && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center gap-2">
                <Users className="h-5 w-5 text-[#F97316]" />
                <h2 className="font-display text-lg font-bold text-[#0D326D]">Platform Users &amp; 13-Role RBAC</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                    <tr>
                      <th className="p-3">Full Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Assigned Roles</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Security</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {admin.users.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3 font-bold text-[#0D326D]">{u.fullName}</td>
                        <td className="p-3 text-slate-600">{u.email}</td>
                        <td className="p-3 font-mono text-[11px] text-[#F97316]">{u.roles.join(', ')}</td>
                        <td className="p-3">{u.isActive ? 'Active' : 'Disabled'}</td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => resetUserPassword(u.id, u.fullName)}
                            className="rounded-full bg-[#EEF4FB] px-3 py-1 text-[11px] font-bold text-[#0D326D] hover:bg-blue-100"
                          >
                            Reset Password
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STUDENTS */}
          {view === 'students' && admin && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display mb-3 text-lg font-bold text-[#0D326D]">Central Student Registry</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                    <tr>
                      <th className="p-3">Admission No</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Class / Sec</th>
                      <th className="p-3">NPEN</th>
                      <th className="p-3">Transport</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {admin.students.map((s) => (
                      <tr key={s.id}>
                        <td className="p-3 font-mono font-bold text-[#0D326D]">{s.admissionNo}</td>
                        <td className="p-3 font-semibold">{s.fullName}</td>
                        <td className="p-3">{s.className}-{s.sectionName}</td>
                        <td className="p-3 text-slate-500">{s.npen || 'Pending'}</td>
                        <td className="p-3 text-slate-500">{s.transportRoute || 'Self'}</td>
                        <td className="p-3 font-bold uppercase text-emerald-700">{s.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AUDIT & MESSAGE LOGS */}
          {view === 'audit' && admin && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-[#F97316]" />
                  <h2 className="font-display text-lg font-bold text-[#0D326D]">Immutable Audit Trail</h2>
                </div>
                <div className="space-y-2 text-xs">
                  {admin.auditLogs.map((a) => (
                    <div key={a.id} className="rounded-xl bg-slate-50 p-3">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#0D326D]">{a.action}</span>
                        <span className="text-slate-400">{a.createdAt.slice(0, 16).replace('T', ' ')}</span>
                      </div>
                      <p className="mt-1 text-slate-600">{a.actorName} — {a.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-display mb-3 text-lg font-bold text-[#0D326D]">WhatsApp, Email &amp; Push Dispatch Log</h2>
                <div className="space-y-2 text-xs">
                  {admin.messageLogs.map((m) => (
                    <div key={m.id} className="rounded-xl bg-slate-50 p-3">
                      <div className="flex justify-between font-bold">
                        <span className="uppercase text-[#F97316]">{m.channel} • {m.templateCode}</span>
                        <span className="uppercase text-emerald-700">{m.status}</span>
                      </div>
                      <p className="mt-1 text-slate-700">To: {m.recipient} — {m.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2">
                <LiveChatTakeoverPanel />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
