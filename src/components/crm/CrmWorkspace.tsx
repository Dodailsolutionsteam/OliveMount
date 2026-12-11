'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart2,
  Calendar,
  Download,
  Filter,
  MessageSquare,
  PhoneCall,
  Plus,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { CampusVisit, Lead, LeadActivity, PipelineStage, SessionUser } from '@/lib/types';
import { LiveChatTakeoverPanel } from '@/components/portal/LiveChatTakeoverPanel';

interface AnalyticsData {
  totalEnquiries: number;
  confirmedAdmissions: number;
  contactRatePct: number;
  visitRatePct: number;
  conversionRatePct: number;
  overdueFollowups: number;
  todayFollowups: number;
  unassignedCount: number;
  admissionRevenue: number;
  byStage: { slug: string; name: string; color: string; count: number }[];
  bySource: { source: string; count: number }[];
  byGrade: { grade: string; count: number }[];
}

export function CrmWorkspace({ user }: { user: SessionUser }) {
  const [tab, setTab] = useState<'kanban' | 'list' | 'visits' | 'chats' | 'analytics'>('kanban');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const [visits, setVisits] = useState<CampusVisit[]>([]);
  const [salesTeam, setSalesTeam] = useState<{ id: string; fullName: string; roles: string[] }[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [activityType, setActivityType] = useState<'note' | 'call' | 'whatsapp' | 'followup'>('call');
  const [nextFollowupInput, setNextFollowupInput] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newLead, setNewLead] = useState({
    parentName: '',
    phone: '',
    email: '',
    studentName: '',
    interestedGrade: 'Nursery',
    sourceCode: 'walk_in',
    residentialLocation: 'Attapur',
    message: '',
  });
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const canAssign = user.permissions.includes('crm.leads.assign');
  const canExport = user.permissions.includes('crm.leads.export');

  const refreshAll = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (stageFilter) params.set('stage', stageFilter);

    const [lRes, aRes, vRes] = await Promise.all([
      fetch(`/api/crm/leads?${params.toString()}`),
      fetch('/api/crm/analytics'),
      fetch('/api/crm/visits'),
    ]);

    const [lJson, aJson, vJson] = await Promise.all([lRes.json(), aRes.json(), vRes.json()]);
    if (lJson.ok) {
      setLeads(lJson.data.leads);
      setStages(lJson.data.stages);
      setActivities(lJson.data.activities);
      setSalesTeam(lJson.data.salesTeam);
      if (selectedLead) {
        const refreshed = lJson.data.leads.find((x: Lead) => x.id === selectedLead.id);
        if (refreshed) setSelectedLead(refreshed);
      }
    }
    if (aJson.ok) setAnalytics(aJson.data);
    if (vJson.ok) setVisits(vJson.data);
  }, [search, stageFilter, selectedLead]);

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, stageFilter]);

  async function patchLead(leadId: string, body: Record<string, unknown>) {
    const res = await fetch(`/api/crm/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const j = await res.json();
    if (j.ok) {
      setFeedbackMsg('Lead updated successfully.');
      await refreshAll();
    } else {
      setFeedbackMsg(j.error || 'Update failed');
    }
  }

  async function createLeadManual(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/crm/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLead),
    });
    const j = await res.json();
    if (j.ok) {
      setShowCreate(false);
      setNewLead({ parentName: '', phone: '', email: '', studentName: '', interestedGrade: 'Nursery', sourceCode: 'walk_in', residentialLocation: 'Attapur', message: '' });
      setFeedbackMsg('New lead created.');
      await refreshAll();
    } else {
      setFeedbackMsg(j.error || 'Failed to create lead');
    }
  }

  async function updateVisitStatus(id: string, status: CampusVisit['status'], feedback?: string) {
    await fetch('/api/crm/visits', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, feedback }),
    });
    await refreshAll();
  }

  const nowMs = Date.now();

  return (
    <div className="space-y-6">
      {feedbackMsg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          <span>{feedbackMsg}</span>
          <button type="button" onClick={() => setFeedbackMsg('')}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* KPI Strip */}
      {analytics && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Total Leads</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#0D326D]">{analytics.totalEnquiries}</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-[11px] font-semibold uppercase text-amber-800">Today&apos;s Follow-ups</p>
            <p className="mt-1 font-display text-2xl font-bold text-amber-900">{analytics.todayFollowups}</p>
          </div>
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-red-700">
              <AlertTriangle className="h-3.5 w-3.5" /> Overdue
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-red-800">{analytics.overdueFollowups}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Unassigned</p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900">{analytics.unassignedCount}</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-[11px] font-semibold uppercase text-emerald-800">Confirmed</p>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-900">{analytics.confirmedAdmissions}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Conversion</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#F97316]">{analytics.conversionRatePct}%</p>
          </div>
        </div>
      )}

      {/* Action & Tab Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'kanban', label: '16-Stage Kanban' },
            { id: 'list', label: 'Lead Queue' },
            { id: 'visits', label: `Campus Visits (${visits.length})` },
            { id: 'chats', label: 'Live Chats & Takeover' },
            { id: 'analytics', label: 'Analytics' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id ? 'bg-[#0D326D] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, parent, phone..."
              className="rounded-xl border border-slate-200 py-2 pl-8 pr-3 text-xs outline-none focus:border-[#0D326D]"
            />
          </div>
          <div className="relative flex items-center">
            <Filter className="mr-1 h-3.5 w-3.5 text-slate-400" />
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
            >
              <option value="">All 16 Stages</option>
              {stages.map((s) => (
                <option key={s.slug} value={s.slug}>{s.name}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#EA580C]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Lead
          </button>
          {canExport && (
            <>
              <a
                href="/api/crm/leads/export?format=xls"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <Download className="h-3.5 w-3.5" /> Export Excel
              </a>
              <a
                href="/api/crm/leads/export?format=csv"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </a>
            </>
          )}
        </div>
      </div>

      {/* School Scenario Quick Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { label: 'All Pipeline', slug: '' },
          { label: 'New Enquiries', slug: 'new_enquiry' },
          { label: 'Visits Scheduled', slug: 'campus_visit_scheduled' },
          { label: 'Fee Pending', slug: 'fee_payment_pending' },
          { label: 'New Joiners (Confirmed)', slug: 'admission_confirmed' },
          { label: 'Closed / Lost', slug: 'lost_closed' },
        ].map((pill) => (
          <button
            key={pill.label}
            type="button"
            onClick={() => setStageFilter(pill.slug)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              stageFilter === pill.slug
                ? 'bg-[#F97316] text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* KANBAN PIPELINE */}
      {tab === 'kanban' && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => {
            const stageLeads = leads.filter((l) => l.stageSlug === stage.slug);
            return (
              <div key={stage.slug} className="w-72 shrink-0 rounded-2xl border border-slate-200 bg-slate-100/70 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                    <h3 className="text-xs font-bold text-slate-800">{stage.name}</h3>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {stageLeads.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {stageLeads.map((lead) => {
                    const isOverdue = lead.nextFollowupAt && new Date(lead.nextFollowupAt).getTime() < nowMs && !stage.isTerminal;
                    return (
                      <div
                        key={lead.id}
                        onClick={() => {
                          setSelectedLead(lead);
                          setNextFollowupInput(lead.nextFollowupAt?.slice(0, 16) || '');
                        }}
                        className="cursor-pointer rounded-xl border border-slate-200 bg-white p-3 shadow-xs transition hover:border-[#0D326D]"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold">
                          <span className="text-[#F97316]">{lead.leadCode}</span>
                          <span className={`rounded px-1.5 py-0.5 uppercase ${lead.priority === 'urgent' ? 'bg-red-100 text-red-700' : lead.priority === 'high' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                            {lead.priority} • {lead.score}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-[#0D326D]">{lead.studentName}</p>
                        <p className="text-xs text-slate-600">{lead.parentName} • {lead.interestedGrade}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{lead.phone} • {lead.sourceCode}</p>
                        {isOverdue && (
                          <p className="mt-2 rounded bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                            Follow-up Overdue
                          </p>
                        )}
                      </div>
                    );
                  })}
                  {stageLeads.length === 0 && (
                    <p className="py-4 text-center text-[11px] text-slate-400">No leads in stage</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLE QUEUE */}
      {tab === 'list' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="p-3">Lead</th>
                <th className="p-3">Parent &amp; Phone</th>
                <th className="p-3">Grade</th>
                <th className="p-3">Stage</th>
                <th className="p-3">Assigned To</th>
                <th className="p-3">Next Follow-up</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((l) => {
                const owner = salesTeam.find((u) => u.id === l.assignedTo);
                return (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="p-3">
                      <p className="font-bold text-[#0D326D]">{l.studentName}</p>
                      <p className="text-[11px] text-slate-500">{l.leadCode} • {l.sourceCode}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium">{l.parentName}</p>
                      <p className="text-slate-500">{l.phone}</p>
                    </td>
                    <td className="p-3 font-medium">{l.interestedGrade}</td>
                    <td className="p-3">
                      <select
                        value={l.stageSlug}
                        onChange={(e) => patchLead(l.id, { stageSlug: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        {stages.map((s) => (
                          <option key={s.slug} value={s.slug}>{s.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      {canAssign ? (
                        <select
                          value={l.assignedTo || ''}
                          onChange={(e) => patchLead(l.id, { assignedTo: e.target.value || null })}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                        >
                          <option value="">Unassigned</option>
                          {salesTeam.map((m) => (
                            <option key={m.id} value={m.id}>{m.fullName}</option>
                          ))}
                        </select>
                      ) : (
                        <span>{owner?.fullName || 'Unassigned'}</span>
                      )}
                    </td>
                    <td className="p-3 text-slate-600">{l.nextFollowupAt ? l.nextFollowupAt.slice(0, 10) : '—'}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => setSelectedLead(l)}
                        className="rounded-lg bg-[#EEF4FB] px-2.5 py-1 font-semibold text-[#0D326D]"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CAMPUS VISITS CALENDAR */}
      {tab === 'visits' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#F97316]" />
            <h2 className="font-display text-lg font-bold text-[#0D326D]">Campus Visit &amp; Counselling Calendar</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {visits.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-bold text-[#0D326D]">{v.appointmentDate} • {v.slotTime} — {v.interactionType}</p>
                  <p className="text-xs text-slate-600">
                    Student: {v.studentName} ({v.interestedGrade}) • Parent: {v.parentName} ({v.phone}) • Counsellor: {v.counsellorName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold uppercase text-slate-700">{v.status}</span>
                  {v.status === 'confirmed' && (
                    <>
                      <button type="button" onClick={() => updateVisitStatus(v.id, 'completed', 'Campus tour & counselling completed')} className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-semibold text-white">Mark Completed</button>
                      <button type="button" onClick={() => updateVisitStatus(v.id, 'cancelled')} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-700">Cancel</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && analytics && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <BarChart2 className="h-5 w-5 text-[#F97316]" />
              <h3 className="font-display text-lg font-bold text-[#0D326D]">Enquiries by Source</h3>
            </div>
            <div className="space-y-3">
              {analytics.bySource.map((item) => (
                <div key={item.source}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{item.source}</span>
                    <span>{item.count}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full bg-[#0D326D]" style={{ width: `${Math.min(100, (item.count / Math.max(1, analytics.totalEnquiries)) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-display mb-4 text-lg font-bold text-[#0D326D]">Funnel Metrics &amp; Revenue</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Contact Rate</p>
                <p className="font-display text-2xl font-bold text-[#0D326D]">{analytics.contactRatePct}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Campus Visit Rate</p>
                <p className="font-display text-2xl font-bold text-[#0D326D]">{analytics.visitRatePct}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Admission Conversion</p>
                <p className="font-display text-2xl font-bold text-emerald-700">{analytics.conversionRatePct}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Recorded Revenue</p>
                <p className="font-display text-2xl font-bold text-[#F97316]">₹{analytics.admissionRevenue.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'chats' && <LiveChatTakeoverPanel />}

      {/* LEAD DETAIL DRAWER */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-bold text-[#F97316]">{selectedLead.leadCode}</p>
                <h2 className="font-display text-xl font-bold text-[#0D326D]">{selectedLead.studentName}</h2>
                <p className="text-xs text-slate-500">Parent: {selectedLead.parentName} • {selectedLead.phone} • {selectedLead.email}</p>
              </div>
              <button type="button" onClick={() => setSelectedLead(null)} className="rounded-lg p-1 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Pipeline Stage</label>
                  <select
                    value={selectedLead.stageSlug}
                    onChange={(e) => patchLead(selectedLead.id, { stageSlug: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    {stages.map((s) => (
                      <option key={s.slug} value={s.slug}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Priority</label>
                  <select
                    value={selectedLead.priority}
                    onChange={(e) => patchLead(selectedLead.id, { priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {canAssign && (
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase text-slate-500">
                    <UserCheck className="h-3.5 w-3.5" /> Assigned Executive / Counsellor
                  </label>
                  <select
                    value={selectedLead.assignedTo || ''}
                    onChange={(e) => patchLead(selectedLead.id, { assignedTo: e.target.value || null })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {salesTeam.map((m) => (
                      <option key={m.id} value={m.id}>{m.fullName}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Schedule Next Follow-up</label>
                <div className="flex gap-2">
                  <input
                    type="datetime-local"
                    value={nextFollowupInput}
                    onChange={(e) => setNextFollowupInput(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => patchLead(selectedLead.id, { nextFollowupAt: nextFollowupInput ? new Date(nextFollowupInput).toISOString() : null })}
                    className="rounded-xl bg-[#0D326D] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold text-[#0D326D]">Log Call / WhatsApp / Note</p>
                <div className="mt-2 flex gap-2">
                  {[
                    { id: 'call', label: 'Call Log', icon: PhoneCall },
                    { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
                    { id: 'note', label: 'Note', icon: MessageSquare },
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActivityType(b.id as typeof activityType)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        activityType === b.id ? 'bg-[#0D326D] text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Enter summary of parent call, visit feedback, or follow-up note..."
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!noteInput.trim()) return;
                    patchLead(selectedLead.id, { note: noteInput, activityType });
                    setNoteInput('');
                  }}
                  className="mt-2 rounded-xl bg-[#F97316] px-4 py-2 text-xs font-semibold text-white"
                >
                  Log Activity
                </button>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase text-slate-500">Activity Timeline</h3>
                <div className="mt-2 space-y-2">
                  {activities
                    .filter((a) => a.leadId === selectedLead.id)
                    .map((a) => (
                      <div key={a.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                        <div className="flex justify-between text-[10px] font-bold text-slate-400">
                          <span className="uppercase text-[#F97316]">{a.activityType} • {a.actorName}</span>
                          <span>{a.createdAt.slice(0, 16).replace('T', ' ')}</span>
                        </div>
                        <p className="mt-1 text-slate-700">{a.summary}</p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD MANUAL LEAD MODAL */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={createLeadManual} className="w-full max-w-md space-y-3 rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0D326D]">Add Walk-in / Phone Lead</h3>
              <button type="button" onClick={() => setShowCreate(false)}><X className="h-5 w-5" /></button>
            </div>
            <input required placeholder="Parent Name" value={newLead.parentName} onChange={(e) => setNewLead({ ...newLead, parentName: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            <input required placeholder="Phone Number" value={newLead.phone} onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            <input required type="email" placeholder="Email" value={newLead.email} onChange={(e) => setNewLead({ ...newLead, email: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            <input required placeholder="Student Name" value={newLead.studentName} onChange={(e) => setNewLead({ ...newLead, studentName: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newLead.interestedGrade} onChange={(e) => setNewLead({ ...newLead, interestedGrade: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-xs">
                {['Nursery', 'PP 1 (LKG)', 'PP 2 (UKG)', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <select value={newLead.sourceCode} onChange={(e) => setNewLead({ ...newLead, sourceCode: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-xs">
                <option value="walk_in">Walk-in Desk</option>
                <option value="phone_call">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="google_ads">Google Ads</option>
                <option value="facebook_ads">Facebook Ads</option>
                <option value="referral">Parent Referral</option>
              </select>
            </div>
            <button type="submit" className="w-full rounded-xl bg-[#0D326D] py-2.5 text-xs font-semibold text-white">Create Lead</button>
          </form>
        </div>
      )}
    </div>
  );
}
