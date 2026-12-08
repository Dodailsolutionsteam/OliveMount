import { redirect } from 'next/navigation';
import { PortalShell } from '@/components/portal/PortalShell';
import { FinanceWorkspace } from '@/components/portal/FinanceWorkspace';
import { getCurrentSession } from '@/lib/auth/server';
import { hasPermission } from '@/lib/auth/rbac';

export const dynamic = 'force-dynamic';

export default async function FinancePortalPage() {
  const user = await getCurrentSession();
  if (!user) redirect('/login');
  if (!hasPermission(user, 'finance.read')) redirect('/login');

  return (
    <PortalShell user={user} title="Fees & Financial Operations" subtitle="Grade-wise fee structures, student invoices, payment collection, receipts & audit trail">
      <FinanceWorkspace />
    </PortalShell>
  );
}
