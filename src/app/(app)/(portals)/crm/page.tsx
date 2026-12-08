import { redirect } from 'next/navigation';
import { PortalShell } from '@/components/portal/PortalShell';
import { CrmWorkspace } from '@/components/crm/CrmWorkspace';
import { getCurrentSession } from '@/lib/auth/server';
import { hasPermission } from '@/lib/auth/rbac';

export const dynamic = 'force-dynamic';

export default async function CrmPage() {
  const user = await getCurrentSession();
  if (!user) redirect('/login');
  if (!hasPermission(user, 'crm.leads.read_all') && !hasPermission(user, 'crm.leads.read_assigned')) {
    redirect('/login');
  }

  return (
    <PortalShell
      user={user}
      title="Admissions CRM & Visit Calendar"
      subtitle="16-stage admissions pipeline, follow-up compliance, campus visit management & conversion analytics"
    >
      <CrmWorkspace user={user} />
    </PortalShell>
  );
}
