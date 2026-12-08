'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SCHOOL_ASSETS } from '@/lib/data/verified-school-data';

const PORTALS = [
  {
    id: 'parent',
    label: 'Parent Portal',
    badge: 'FOR PARENTS & GUARDIANS',
    description: 'Track daily attendance, homework, exam report cards, timetable, and pay school fees online.',
    icon: Users,
    accent: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    id: 'teacher',
    label: 'Teacher Portal',
    badge: 'FOR FACULTY & CLASS TEACHERS',
    description: 'Mark smart attendance, assign class homework, enter assessment marks, and respond to parents.',
    icon: BookOpen,
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'principal',
    label: 'Principal & Management',
    badge: 'FOR PRINCIPAL & MANAGEMENT',
    description: 'Monitor school-wide student strength, admissions conversion, staff performance & fee analytics.',
    icon: LayoutDashboard,
    accent: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    id: 'student',
    label: 'Student Hub',
    badge: 'FOR STUDENTS (GRADES I–XII)',
    description: 'View class timetable, daily homework assignments, attendance record, and published results.',
    icon: GraduationCap,
    accent: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    id: 'crm',
    label: 'Admissions CRM',
    badge: 'FOR ADMISSIONS & COUNSELLORS',
    description: 'Manage 16-stage admissions pipeline, campus visit calendar, follow-ups, and Excel exports.',
    icon: BarChart3,
    accent: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  {
    id: 'finance',
    label: 'Finance & Fees',
    badge: 'FOR ACCOUNTS & BURSAR',
    description: 'Manage fee structures, generate student invoices, record payments, and download receipts.',
    icon: CreditCard,
    accent: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  {
    id: 'admin',
    label: 'Super Admin & CMS',
    badge: 'FOR SCHOOL ADMINISTRATORS',
    description: 'Full control over all 37 CMS modules, Page Builder, SEO/AEO/GEO, users & RBAC.',
    icon: Building2,
    accent: 'bg-slate-100 text-[#0D326D] border-slate-300',
  },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPortal = searchParams.get('portal') || 'parent';

  const [selectedPortal, setSelectedPortal] = useState(
    PORTALS.some((p) => p.id === initialPortal) ? initialPortal : 'parent'
  );
  const [mode, setMode] = useState<'signin' | 'forgot' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const p = searchParams.get('portal');
    if (p && PORTALS.some((item) => item.id === p)) {
      setSelectedPortal(p);
    }
  }, [searchParams]);

  const activePortal = PORTALS.find((p) => p.id === selectedPortal) || PORTALS[0];
  const ActiveIcon = activePortal.icon;

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || 'Invalid email or password.');
      } else {
        router.push(json.data.redirectTo || '/');
        router.refresh();
      }
    } catch {
      setError('Network error during sign-in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not process reset request.');
      } else {
        setNotice(json.message);
        setMode('reset');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: resetCode, newPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || 'Password reset failed.');
      } else {
        setNotice(json.message);
        setPassword('');
        setResetCode('');
        setNewPassword('');
        setMode('signin');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#082046] via-[#0D326D] to-[#14438E] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl md:grid-cols-12">
        {/* Left: Stakeholder Portal Selector */}
        <div className="flex flex-col justify-between bg-[#F8FAFC] p-7 md:col-span-5">
          <div>
            <Link href="/" className="inline-flex items-center rounded-xl bg-white px-3.5 py-2.5 shadow-xs">
              <Image
                src={SCHOOL_ASSETS.logoPrimary}
                alt="Olivemount Global School"
                width={155}
                height={56}
                className="h-9 w-auto object-contain"
              />
            </Link>

            <h2 className="font-display mt-6 text-xl font-bold text-[#0D326D]">
              Select Your School Portal
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Choose your role below so we route you to the right Olivemount workspace after verification.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2">
              {PORTALS.map((portal) => {
                const Icon = portal.icon;
                const active = portal.id === selectedPortal;
                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => {
                      setSelectedPortal(portal.id);
                      setError('');
                    }}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? 'border-[#F97316] bg-[#FFF7ED] shadow-xs'
                        : 'border-slate-200 bg-white hover:border-[#0D326D]/30 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-[#F97316] text-white' : 'bg-[#EEF4FB] text-[#0D326D]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className={`text-xs font-bold ${active ? 'text-[#0D326D]' : 'text-slate-800'}`}>
                        {portal.label}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">{portal.badge}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-[11px] text-slate-500">
            Need help accessing your account? Contact the School Office at <strong className="text-[#0D326D]">+91 97778 57778</strong>.
          </p>
        </div>

        {/* Right: Active Portal Sign-In / Forgot Password */}
        <div className="flex flex-col justify-center p-8 sm:p-10 md:col-span-7">
          <div className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider ${activePortal.accent}`}>
            <ActiveIcon className="h-3.5 w-3.5" />
            {activePortal.badge}
          </div>

          <h1 className="font-display mt-3 text-2xl font-bold text-[#0D326D] sm:text-3xl">
            {mode === 'signin'
              ? `Sign In — ${activePortal.label}`
              : mode === 'forgot'
                ? 'Reset Your Password'
                : 'Enter Verification Code'}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {mode === 'signin'
              ? activePortal.description
              : mode === 'forgot'
                ? 'Enter your registered school email address to receive a 6-digit password reset code.'
                : 'Enter the 6-digit verification code sent to your email and choose a new password.'}
          </p>

          {notice && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Registered Email Address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@olivemountglobalschool.com"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#0D326D]"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#0D326D]">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setNotice('');
                    }}
                    className="text-xs font-semibold text-[#F97316] hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[#0D326D]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0D326D] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#14438E] disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                Sign In to {activePortal.label}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Registered Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F97316] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#EA580C] disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                Send Reset Code
              </button>

              <button
                type="button"
                onClick={() => setMode('signin')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0D326D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleReset} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0D326D]">Registered Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0D326D]">6-Digit Verification Code</label>
                <input
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tracking-widest outline-none focus:border-[#0D326D]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0D326D]">New Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new strong password"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0D326D]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0D326D] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#14438E] disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                Update Password &amp; Sign In
              </button>

              <button
                type="button"
                onClick={() => setMode('signin')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0D326D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </button>
            </form>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <Link href="/" className="hover:text-[#0D326D]">&larr; Back to Public Website</Link>
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0284C7]" /> Encrypted Session &amp; RBAC
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#0D326D] text-white">Loading portal login...</div>}>
      <LoginContent />
    </Suspense>
  );
}
