import { redirect } from 'next/navigation';
import { PortalShell } from '@/components/portal/PortalShell';
import { ParentWorkspace } from '@/components/portal/ParentWorkspace';
import { getCurrentSession } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function ParentPortalPage() {
  const user = await getCurrentSession();
  if (!user) redirect('/login');
  if (!user.roles.some((r) => ['parent', 'super_admin', 'school_admin'].includes(r))) redirect('/login');

  return (
    <PortalShell user={user} title="Parent Portal" subtitle="Track your children's attendance, homework, exam results, fees, and school requests">
      <ParentWorkspace />
    </PortalShell>
  );
}
