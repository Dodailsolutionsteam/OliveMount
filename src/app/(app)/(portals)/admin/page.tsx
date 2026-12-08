import { redirect } from 'next/navigation';
import { AdminWorkspace } from '@/components/portal/AdminWorkspace';
import { getCurrentSession } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function AdminPortalPage() {
  const user = await getCurrentSession();
  if (!user) redirect('/login');
  if (!user.roles.some((r) => ['super_admin', 'school_admin', 'content_editor', 'hr_manager'].includes(r))) {
    redirect('/login');
  }

  return <AdminWorkspace user={user} />;
}
