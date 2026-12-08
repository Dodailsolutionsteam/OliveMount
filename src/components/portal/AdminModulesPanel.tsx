'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ADMIN_MODULE_DEFS, AdminModuleItem } from '@/lib/cms/admin-modules';

export function AdminModulesPanel({
  initialSlug = 'banners',
  controlledSlug,
  hideSidebar = false,
  externalTriggerAdd = 0,
}: {
  initialSlug?: string;
  controlledSlug?: string;
  hideSidebar?: boolean;
  externalTriggerAdd?: number;
}) {
  const [internalSlug, setInternalSlug] = useState(initialSlug);
  const activeSlug = controlledSlug || internalSlug;
  const setActiveSlug = setInternalSlug;
  const [moduleFilter, setModuleFilter] = useState('');
  const [items, setItems] = useState<AdminModuleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminModuleItem | null>(null);
  const [form, setForm] = useState<Omit<AdminModuleItem, 'id'>>({
    title: '',
    subtitle: '',
    category: '',
    year: '',
    image: '',
    url: '',
    sortOrder: 1,
    status: 'Active',
    details: '',
  });
  const [uploadingImg, setUploadingImg] = useState(false);

  const activeDef = useMemo(
    () => ADMIN_MODULE_DEFS.find((m) => m.slug === activeSlug) || ADMIN_MODULE_DEFS[0],
    [activeSlug]
  );

  async function loadModule(slug: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin-modules/${slug}`);
      const json = await res.json();
      if (json.ok && Array.isArray(json.data)) {
        setItems(json.data);
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setPage(1);
    setSearchQuery('');
    loadModule(activeSlug);
  }, [activeSlug]);

  useEffect(() => {
    if (externalTriggerAdd > 0) {
      openAdd();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalTriggerAdd]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    if (!q) return sorted;
    return sorted.filter((it) =>
      [it.title, it.subtitle, it.category, it.year, it.status, it.details]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [items, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  function openAdd() {
    setEditingItem(null);
    setForm({
      title: '',
      subtitle: '',
      category: '',
      year: '',
      image: '',
      url: '',
      sortOrder: items.length + 1,
      status: 'Active',
      details: '',
    });
    setModalOpen(true);
  }

  function openEdit(item: AdminModuleItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      subtitle: item.subtitle || '',
      category: item.category || '',
      year: item.year || '',
      image: item.image || '',
      url: item.url || '',
      sortOrder: item.sortOrder,
      status: item.status,
      details: item.details || '',
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setBannerMsg(null);

    if (editingItem) {
      const res = await fetch(`/api/admin-modules/${activeSlug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingItem.id, ...form }),
      });
      const json = await res.json();
      if (json.ok) {
        setBannerMsg({ type: 'ok', text: `Updated "${form.title}" in ${activeDef.label}.` });
        setModalOpen(false);
        await loadModule(activeSlug);
      } else {
        setBannerMsg({ type: 'err', text: json.error || 'Failed to update item.' });
      }
    } else {
      const res = await fetch(`/api/admin-modules/${activeSlug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.ok) {
        setBannerMsg({ type: 'ok', text: `Added "${form.title}" to ${activeDef.label}.` });
        setModalOpen(false);
        await loadModule(activeSlug);
      } else {
        setBannerMsg({ type: 'err', text: json.error || 'Failed to add item.' });
      }
    }
  }

  async function toggleStatus(item: AdminModuleItem) {
    const nextStatus = item.status === 'Active' ? 'InActive' : 'Active';
    const res = await fetch(`/api/admin-modules/${activeSlug}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, status: nextStatus }),
    });
    const json = await res.json();
    if (json.ok) {
      setBannerMsg({ type: 'ok', text: `"${item.title}" marked ${nextStatus}.` });
      await loadModule(activeSlug);
    }
  }

  async function handleDelete(item: AdminModuleItem) {
    const res = await fetch(`/api/admin-modules/${activeSlug}?id=${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (json.ok) {
      setBannerMsg({ type: 'ok', text: `Deleted "${item.title}" from ${activeDef.label}.` });
      await loadModule(activeSlug);
    } else {
      setBannerMsg({ type: 'err', text: json.error || 'Delete failed.' });
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/cms/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.ok && json.data?.url) {
        setForm((prev) => ({ ...prev, image: json.data.url }));
      }
    } finally {
      setUploadingImg(false);
    }
  }

  const groupedModules = useMemo(() => {
    const q = moduleFilter.trim().toLowerCase();
    const groups = new Map<string, typeof ADMIN_MODULE_DEFS>();
    for (const def of ADMIN_MODULE_DEFS) {
      if (q && !def.label.toLowerCase().includes(q) && !def.group.toLowerCase().includes(q)) continue;
      const list = groups.get(def.group) || [];
      list.push(def);
      groups.set(def.group, list);
    }
    return Array.from(groups.entries());
  }, [moduleFilter]);

  return (
    <div className={hideSidebar ? 'space-y-4' : 'grid gap-5 lg:grid-cols-12'}>
      {/* Left Module Directory (hidden when unified single sidebar is used) */}
      {!hideSidebar && (
      <aside className="rounded-2xl border border-slate-200 bg-[#0D326D] p-3 text-white shadow-sm lg:col-span-3">
        <div className="mb-3 px-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
            CMS Modules ({ADMIN_MODULE_DEFS.length})
          </p>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blue-200" />
            <input
              type="search"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              placeholder="Filter modules..."
              className="w-full rounded-xl border border-white/15 bg-white/10 py-1.5 pl-8 pr-2.5 text-xs text-white placeholder:text-blue-200/70 outline-hidden focus:border-orange-400"
            />
          </div>
        </div>

        <div className="max-h-[600px] space-y-3 overflow-y-auto pr-1">
          {groupedModules.map(([groupName, defs]) => (
            <div key={groupName}>
              <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-blue-200/70">
                {groupName}
              </p>
              <div className="space-y-0.5">
                {defs.map((def) => {
                  const active = def.slug === activeSlug;
                  return (
                    <button
                      key={def.slug}
                      type="button"
                      onClick={() => setActiveSlug(def.slug)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                        active
                          ? 'bg-[#F97316] font-semibold text-white shadow-sm'
                          : 'text-blue-100/90 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{def.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-blue-200/70">
              Enquiries &amp; Leads (CRM)
            </p>
            <div className="space-y-0.5">
              <Link
                href="/crm"
                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-blue-100/90 hover:bg-white/10 hover:text-white"
              >
                <span>Admissions Enquiry</span>
                <ExternalLink className="h-3 w-3 opacity-70" />
              </Link>
              <Link
                href="/crm"
                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-blue-100/90 hover:bg-white/10 hover:text-white"
              >
                <span>Enquiry Details</span>
                <ExternalLink className="h-3 w-3 opacity-70" />
              </Link>
            </div>
          </div>
        </div>
      </aside>
      )}

      {/* Right DataTable Card (exact reference design) */}
      <div className={hideSidebar ? 'space-y-4' : 'space-y-4 lg:col-span-9'}>
        {bannerMsg && (
          <div
            className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-semibold ${
              bannerMsg.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button type="button" onClick={() => setBannerMsg(null)} className="opacity-60 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {/* Module Subheader Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0D326D]">{activeDef.label}</h2>
              <p className="text-xs text-slate-500">
                Manage {activeDef.label.toLowerCase()} records ({activeDef.group})
              </p>
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#EA580C]"
            >
              <Plus className="h-4 w-4" /> Add {activeDef.label.replace(/s$/, '')}
            </button>
          </div>

          {/* Table Controls: Show entries + Search */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span>Show</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-hidden focus:border-[#0D326D]"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>entries</span>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={`Search ${activeDef.label.toLowerCase()}...`}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-700 outline-hidden focus:border-[#0D326D]"
              />
            </div>
          </div>

          {/* DataTable */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-slate-200 bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Image</th>
                  <th className="px-4 py-3">Sort Order</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      Loading {activeDef.label}...
                    </td>
                  </tr>
                ) : pagedItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      No records found. Click &ldquo;+ Add&rdquo; to create one.
                    </td>
                  </tr>
                ) : (
                  pagedItems.map((item, idx) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-medium text-slate-500">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800">{item.title}</p>
                        {(item.subtitle || item.category || item.year) && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                            {[item.category, item.year, item.subtitle].filter(Boolean).join(' • ')}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.image ? (
                          <div className="relative h-10 w-16 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <span className="inline-flex h-9 w-14 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-slate-400">
                            <ImageIcon className="h-4 w-4" />
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{item.sortOrder}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleStatus(item)}
                          title="Click to toggle Active / InActive"
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            item.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.status === 'Active' ? 'bg-emerald-500' : 'bg-sky-500'
                            }`}
                          />
                          {item.status === 'Active' ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-semibold text-sky-700 transition hover:bg-sky-100"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            aria-label={`Delete ${item.title}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500">
            <p>
              Showing {filteredItems.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{' '}
              {Math.min(safePage * pageSize, filteredItems.length)} of {filteredItems.length} entries
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition ${
                    p === safePage
                      ? 'bg-[#0D326D] text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-[#0D326D]">
                {editingItem ? `Edit ${activeDef.label}` : `Add ${activeDef.label.replace(/s$/, '')}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden focus:border-[#0D326D]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Subtitle / Short Description</label>
                <input
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden focus:border-[#0D326D]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden focus:border-[#0D326D]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Year</label>
                <input
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  placeholder="2026-27"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden focus:border-[#0D326D]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Image URL or Upload</label>
                <div className="flex gap-2">
                  <input
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="/media/migrated/..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden focus:border-[#0D326D]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImg ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Link / URL</label>
                <input
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="/academics"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden focus:border-[#0D326D]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Sort Order</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden focus:border-[#0D326D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as 'Active' | 'InActive' })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden focus:border-[#0D326D]"
                  >
                    <option value="Active">Active</option>
                    <option value="InActive">InActive</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#F97316] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#EA580C]"
              >
                {editingItem ? 'Save Changes' : 'Create Record'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
