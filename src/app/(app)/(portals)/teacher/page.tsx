import { redirect } from 'next/navigation';
import { PortalShell } from '@/components/portal/PortalShell';
import { TeacherWorkspace } from '@/components/portal/TeacherWorkspace';
import { getCurrentSession } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function TeacherPortalPage() {
  const user = await getCurrentSession();
  if (!user) redirect('/login');
  if (!user.roles.some((r) => ['teacher', 'principal', 'school_admin', 'super_admin'].includes(r))) redirect('/login');

  return (
    <PortalShell user={user} title="Teacher Portal" subtitle="Assigned classes attendance, homework publishing, exam marks entry & parent communications">
      <TeacherWorkspace />
    </PortalShell>
  );
}
