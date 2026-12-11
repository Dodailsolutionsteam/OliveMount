import { readDb } from '@/lib/db/store';
import { MobileBottomNav } from '@/components/public/MobileBottomNav';
import { ScrollProgressBar } from '@/components/public/MotionPrimitives';
import { ParentAssistantWidget } from '@/components/public/ParentAssistantWidget';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';

export const dynamic = 'force-dynamic';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const db = readDb();
  const dynamicMenu = (db.adminModules?.menulist || [])
    .filter((m) => m.status === 'Active' && m.url)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((m) => ({ label: m.title, href: m.url! }));

  return (
    <div className="flex min-h-screen flex-col pb-16 sm:pb-24 lg:pb-0">
      <ScrollProgressBar />
      <SiteHeader settings={db.settings} dynamicMenu={dynamicMenu} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={db.settings} />
      <MobileBottomNav settings={db.settings} />
      <ParentAssistantWidget
        whatsappNumber={db.settings.whatsappNumber}
        schoolName={db.settings.schoolName}
      />
    </div>
  );
}
