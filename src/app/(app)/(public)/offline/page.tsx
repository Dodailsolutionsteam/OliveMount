import type { Metadata } from 'next';
import Link from 'next/link';
import { WifiOff } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Offline',
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF4FB] text-[#0D326D]">
        <WifiOff className="h-8 w-8" />
      </div>
      <h1 className="font-display mt-5 text-3xl font-bold text-[#0D326D]">You Are Currently Offline</h1>
      <p className="mt-2 max-w-md text-sm text-[#475569]">
        Previously viewed public school pages remain available. Authenticated Parent, Teacher, and CRM portals require an active connection to protect student privacy.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="rounded-xl bg-[#0D326D] px-5 py-2.5 text-sm font-semibold text-white">Return Home</Link>
        <a href="tel:+919777857778" className="rounded-xl border border-[#0D326D]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#0D326D]">Call +91 97778 57778</a>
      </div>
    </div>
  );
}
