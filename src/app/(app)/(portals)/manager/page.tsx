import { redirect } from 'next/navigation';
import { PortalShell } from '@/components/portal/PortalShell';
import { getCurrentSession } from '@/lib/auth/server';
import { readDb } from '@/lib/db/store';
import { computeCrmAnalytics } from '@/lib/services/crm-service';

export const dynamic = 'force-dynamic';

export default async function ManagerDashboardPage() {
  const user = await getCurrentSession();
  if (!user) redirect('/login');
  if (!user.roles.some((r) => ['super_admin', 'school_admin', 'principal', 'manager', 'admissions_manager'].includes(r))) {
    redirect('/login');
  }

  const db = readDb();
  const analytics = computeCrmAnalytics(db.leads);
  const executives = db.users.filter((u) => u.roles.some((r) => ['sales_executive', 'counsellor', 'admissions_manager'].includes(r)));
  const totalFeeCollected = db.payments.filter((p) => p.status === 'succeeded').reduce((s, p) => s + p.amount, 0);
  const totalOutstanding = db.invoices.reduce((s, i) => s + Math.max(0, i.totalAmount - i.paidAmount), 0);

  return (
    <PortalShell user={user} title="Management & Principal Oversight" subtitle="School-wide admissions conversion, executive performance, student strength & fee collection">
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">Enrolled Students</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#0D326D]">{db.students.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">Active Leads</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#0D326D]">{analytics.totalEnquiries}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">Conversion Rate</p>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-700">{analytics.conversionRatePct}%</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">Fee Collected</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#0D326D]">₹{totalFeeCollected.toLocaleString('en-IN')}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold uppercase text-slate-500">Outstanding Fees</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#F97316]">₹{totalOutstanding.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-lg font-bold text-[#0D326D]">Admissions Team Performance Comparison</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                <tr>
                  <th className="p-3">Executive</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Assigned Leads</th>
                  <th className="p-3">Campus Visits / Active</th>
                  <th className="p-3">Confirmed Admissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {executives.map((exec) => {
                  const mine = db.leads.filter((l) => l.assignedTo === exec.id);
                  const won = mine.filter((l) => l.stageSlug === 'admission_confirmed').length;
                  return (
                    <tr key={exec.id}>
                      <td className="p-3 font-bold text-[#0D326D]">{exec.fullName}</td>
                      <td className="p-3 uppercase text-slate-500">{exec.roles.join(', ')}</td>
                      <td className="p-3 font-semibold">{mine.length}</td>
                      <td className="p-3">{mine.filter((l) => l.stageSlug.includes('visit')).length}</td>
                      <td className="p-3 font-bold text-emerald-700">{won}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
