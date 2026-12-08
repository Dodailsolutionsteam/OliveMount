'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  History,
  ImagePlus,
  Monitor,
  Newspaper,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import { PAYLOAD_COLLECTIONS } from '@/lib/cms/collections';
import { BlogPost, CmsPage, CmsSection, MediaAsset } from '@/lib/types';

interface CmsStudioProps {
  pages: CmsPage[];
  blogs: BlogPost[];
  media: MediaAsset[];
  faqs: { id: string; category: string; question: string; answer: string; isPublished: boolean }[];
  testimonials: { id: string; authorName: string; relation: string; quote: string; rating: number; isPublished: boolean }[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function CmsStudio({ pages, blogs, media, faqs, testimonials, onRefresh, onNotify }: CmsStudioProps) {
  const [subTab, setSubTab] = useState<'pages' | 'blogs' | 'media' | 'faqs' | 'api'>('pages');
  const [selectedPageId, setSelectedPageId] = useState<string>(pages[0]?.id || 'page-home');
  const [draftPage, setDraftPage] = useState<CmsPage | null>(pages[0] || null);
  const [livePreview, setLivePreview] = useState(false);
  const [previewWidth, setPreviewWidth] = useState<'100%' | '768px' | '375px'>('100%');
  const [previewNonce, setPreviewNonce] = useState(1);
  const [locale, setLocale] = useState<'en' | 'hi' | 'te'>('en');
  const [revisions, setRevisions] = useState<{ version: number; savedAt: string; snapshot: CmsPage }[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState<{ ok: boolean; text: string } | null>(null);
  const [apiCollection, setApiCollection] = useState<string>('facilities');
  const [apiResult, setApiResult] = useState<string>('');
  const [colDocs, setColDocs] = useState<Record<string, unknown>[]>([]);
  const [colNewTitle, setColNewTitle] = useState('');
  const [colNewSub, setColNewSub] = useState('');
  const [colNewBody, setColNewBody] = useState('');
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');

  // Blog editor state
  const [editingBlog, setEditingBlog] = useState<Partial<BlogPost>>({
    title: '',
    slug: '',
    category: 'Campus News',
    excerpt: '',
    content: '',
    featuredImage: media[1]?.url || '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg',
    status: 'published',
  });

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadAlt, setUploadAlt] = useState('');
  const [pickerTarget, setPickerTarget] = useState<{ kind: 'section'; secId: string } | { kind: 'blog' } | null>(null);

  // FAQ/Testimonial state
  const [newFaq, setNewFaq] = useState({ category: 'Admissions', question: '', answer: '' });
  const [newTest, setNewTest] = useState({ authorName: '', relation: 'Parent', quote: '' });

  function selectPage(p: CmsPage) {
    setSelectedPageId(p.id);
    setDraftPage(JSON.parse(JSON.stringify(p)));
  }

  async function createPage(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity: 'page', title: newPageTitle, slug: newPageSlug }),
    });
    const j = await res.json();
    if (j.ok) {
      setNewPageTitle('');
      setNewPageSlug('');
      onNotify(`Page "${j.data.title}" created at ${j.data.slug}`);
      await onRefresh();
      selectPage(j.data);
    } else {
      onNotify(j.error || 'Could not create page');
    }
  }

  async function savePage() {
    if (!draftPage || saving) return;
    setSaving(true);
    setSaveBanner(null);
    try {
      setRevisions((prev) => [{ version: draftPage.version, savedAt: new Date().toLocaleTimeString(), snapshot: JSON.parse(JSON.stringify(draftPage)) }, ...prev].slice(0, 10));
      const res = await fetch('/api/cms', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draftPage),
      });
      const j = await res.json();
      if (!res.ok || !j.ok) {
        const errText = j.error || `Save failed (HTTP ${res.status})`;
        setSaveBanner({ ok: false, text: errText });
        onNotify(errText);
        return;
      }
      const nextVer = draftPage.version + 1;
      setDraftPage({ ...draftPage, version: nextVer });
      const okText = `Saved & Published "${draftPage.title}" (v${nextVer})!`;
      setSaveBanner({ ok: true, text: okText });
      onNotify(okText);
      setPreviewNonce((n) => n + 1);
      await onRefresh();
    } catch {
      const errText = 'Network error while saving page.';
      setSaveBanner({ ok: false, text: errText });
      onNotify(errText);
    } finally {
      setSaving(false);
    }
  }

  function duplicateBlock(sec: CmsSection) {
    if (!draftPage) return;
    const copy: CmsSection = {
      ...JSON.parse(JSON.stringify(sec)),
      id: `sec-${Date.now()}`,
      title: `${sec.title} (Copy)`,
      order: draftPage.sections.length + 1,
    };
    setDraftPage({ ...draftPage, sections: [...draftPage.sections, copy] });
  }

  async function queryPayloadApi(col: string) {
    setApiCollection(col);
    const res = await fetch(`/api/payload/${col}?limit=20`);
    const json = await res.json();
    setColDocs(Array.isArray(json.docs) ? json.docs : []);
    setApiResult(JSON.stringify(json, null, 2));
  }

  async function addCollectionItem(e: React.FormEvent) {
    e.preventDefault();
    if (!colNewTitle.trim()) return;
    let payload: Record<string, unknown> = {};
    if (apiCollection === 'facilities') {
      payload = { name: colNewTitle, category: colNewSub || 'Campus', summary: colNewBody };
    } else if (apiCollection === 'faculty') {
      payload = { name: colNewTitle, role: colNewSub || 'Educator', department: colNewBody || 'Academics' };
    } else if (apiCollection === 'achievements') {
      payload = { title: colNewTitle, year: colNewSub || '2026-27', detail: colNewBody };
    }
    const res = await fetch(`/api/payload/${apiCollection}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    if (j.ok) {
      setColNewTitle('');
      setColNewSub('');
      setColNewBody('');
      onNotify(`Added item to ${apiCollection}.`);
      await queryPayloadApi(apiCollection);
    } else {
      onNotify(j.error || 'Could not add item');
    }
  }

  async function deletePage(id: string) {
    await fetch(`/api/cms?entity=page&id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    onNotify('Page deleted.');
    await onRefresh();
    if (pages[0]) selectPage(pages[0]);
  }

  function addBlock(type: string) {
    if (!draftPage) return;
    const nextOrder = draftPage.sections.length + 1;
    const block: CmsSection = {
      id: `sec-${Date.now()}`,
      type,
      title: type === 'hero' ? 'New Hero Banner' : type === 'cta' ? 'Call to Action Banner' : 'New Content Block',
      subtitle: 'Olivemount Global School',
      body: 'Write your rich content here...',
      visible: true,
      order: nextOrder,
      data: {
        imageUrl: media[1]?.url || '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg',
        ctaLabel: type === 'cta' ? 'Enquire Now' : '',
        ctaHref: '/admissions/enquiry',
      },
    };
    setDraftPage({ ...draftPage, sections: [...draftPage.sections, block] });
  }

  function updateSection(secId: string, patch: Partial<CmsSection>) {
    if (!draftPage) return;
    setDraftPage({
      ...draftPage,
      sections: draftPage.sections.map((s) => (s.id === secId ? { ...s, ...patch } : s)),
    });
  }

  function moveSection(index: number, dir: -1 | 1) {
    if (!draftPage) return;
    const arr = [...draftPage.sections];
    const target = index + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[index], arr[target]] = [arr[target], arr[index]];
    setDraftPage({
      ...draftPage,
      sections: arr.map((s, i) => ({ ...s, order: i + 1 })),
    });
  }

  async function saveBlog(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = Boolean(editingBlog.id);
    const res = await fetch('/api/cms', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity: 'blog', ...editingBlog }),
    });
    const j = await res.json();
    if (j.ok) {
      onNotify(isEdit ? 'Blog post updated.' : 'New blog post published.');
      setEditingBlog({
        title: '',
        slug: '',
        category: 'Campus News',
        excerpt: '',
        content: '',
        featuredImage: media[1]?.url || '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg',
        status: 'published',
      });
      await onRefresh();
    } else {
      onNotify(j.error || 'Blog save failed');
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('altText', uploadAlt || file.name);
    fd.append('category', 'Custom Upload');
    try {
      const res = await fetch('/api/cms/upload', { method: 'POST', body: fd });
      const j = await res.json();
      if (j.ok) {
        onNotify(`Uploaded ${j.data.filename} (+ WebP) to Media Library.`);
        setUploadAlt('');
        await onRefresh();
      } else {
        onNotify(j.error || 'Upload failed');
      }
    } finally {
      setUploading(false);
    }
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity: 'faq', ...newFaq }),
    });
    if ((await res.json()).ok) {
      setNewFaq({ category: 'Admissions', question: '', answer: '' });
      onNotify('FAQ added to public website.');
      await onRefresh();
    }
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity: 'testimonial', ...newTest }),
    });
    if ((await res.json()).ok) {
      setNewTest({ authorName: '', relation: 'Parent', quote: '' });
      onNotify('Parent testimonial added.');
      await onRefresh();
    }
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2.5">
        {[
          { id: 'pages', label: `Page Builder (${pages.length})`, icon: FileText },
          { id: 'blogs', label: `Blog & News Studio (${blogs.length})`, icon: Newspaper },
          { id: 'media', label: `Media Library & Upload (${media.length})`, icon: ImagePlus },
          { id: 'faqs', label: `FAQs & Testimonials`, icon: Plus },
          { id: 'api', label: `Collections & REST API`, icon: Code2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                subTab === t.id ? 'bg-[#0D326D] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. VISUAL PAGE BUILDER */}
      {subTab === 'pages' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="font-display text-sm font-bold text-[#0D326D]">Site Pages</h3>
              <div className="mt-3 space-y-1.5">
                {pages.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => selectPage(p)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs ${
                      selectedPageId === p.id ? 'bg-[#EEF4FB] font-bold text-[#0D326D]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p>{p.title}</p>
                      <p className="font-mono text-[10px] text-slate-500">{p.slug} • v{p.version}</p>
                    </div>
                    <span className="rounded bg-white px-2 py-0.5 text-[10px] uppercase text-[#F97316]">{p.status}</span>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={createPage} className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="font-display text-sm font-bold text-[#0D326D]">+ Create New Page</h3>
              <input required placeholder="Page Title (e.g., Summer Camp 2026)" value={newPageTitle} onChange={(e) => setNewPageTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <input required placeholder="URL Slug (e.g., summer-camp)" value={newPageSlug} onChange={(e) => setNewPageSlug(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <button type="submit" className="w-full rounded-xl bg-[#F97316] py-2 text-xs font-semibold text-white">Create Page at /p/slug</button>
            </form>
          </div>

          {draftPage && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0D326D]">Editing: {draftPage.title}</h3>
                  <p className="font-mono text-xs text-slate-500">Route: {draftPage.slug}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select value={locale} onChange={(e) => setLocale(e.target.value as 'en' | 'hi' | 'te')} className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#0D326D]">
                    <option value="en">Locale: EN</option>
                    <option value="hi">Locale: HI</option>
                    <option value="te">Locale: TE</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setLivePreview((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold ${livePreview ? 'border-[#0D326D] bg-[#EEF4FB] text-[#0D326D]' : 'border-slate-200 text-slate-700'}`}
                  >
                    <Monitor className="h-3.5 w-3.5" /> {livePreview ? 'Hide Live Preview' : 'Live Preview'}
                  </button>
                  <Link href={draftPage.slug} target="_blank" className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">
                    View Live <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  {draftPage.id !== 'page-home' && (
                    <button type="button" onClick={() => deletePage(draftPage.id)} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button type="button" disabled={saving} onClick={savePage} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0D326D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14438E] disabled:opacity-60">
                    <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save & Publish'}
                  </button>
                </div>
              </div>

              {saveBanner && (
                <div className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${saveBanner.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-700'}`}>
                  {saveBanner.text}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <input value={draftPage.title} onChange={(e) => setDraftPage({ ...draftPage, title: e.target.value })} placeholder="Page Title" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                <input value={draftPage.metaTitle} onChange={(e) => setDraftPage({ ...draftPage, metaTitle: e.target.value })} placeholder="SEO Meta Title" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                <select value={draftPage.status} onChange={(e) => setDraftPage({ ...draftPage, status: e.target.value as CmsPage['status'] })} className="rounded-xl border border-slate-300 px-3 py-2 text-xs">
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
              <input value={draftPage.metaDescription} onChange={(e) => setDraftPage({ ...draftPage, metaDescription: e.target.value })} placeholder="SEO Meta Description" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <p className="text-xs font-bold uppercase text-slate-500">Page Sections / Blocks ({draftPage.sections.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => addBlock('hero')} className="rounded-lg bg-[#EEF4FB] px-2.5 py-1 text-[11px] font-semibold text-[#0D326D]">+ Hero Block</button>
                  <button type="button" onClick={() => addBlock('richtext')} className="rounded-lg bg-[#EEF4FB] px-2.5 py-1 text-[11px] font-semibold text-[#0D326D]">+ Text &amp; Image</button>
                  <button type="button" onClick={() => addBlock('cta')} className="rounded-lg bg-[#EEF4FB] px-2.5 py-1 text-[11px] font-semibold text-[#0D326D]">+ CTA Banner</button>
                </div>
              </div>

              <div className="space-y-3">
                {draftPage.sections.map((sec, idx) => (
                  <div key={sec.id} className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#F97316]">
                        #{idx + 1} {sec.type}
                      </span>
                      <div className="flex items-center gap-1">
                        <button type="button" title="Duplicate block" onClick={() => duplicateBlock(sec)} className="rounded p-1 hover:bg-white"><Copy className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => moveSection(idx, -1)} className="rounded p-1 hover:bg-white"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => moveSection(idx, 1)} className="rounded p-1 hover:bg-white"><ArrowDown className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => updateSection(sec.id, { visible: !sec.visible })} className="rounded p-1 hover:bg-white">
                          {sec.visible ? <Eye className="h-3.5 w-3.5 text-emerald-700" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
                        </button>
                        <button type="button" onClick={() => setDraftPage({ ...draftPage, sections: draftPage.sections.filter((s) => s.id !== sec.id) })} className="rounded p-1 text-red-600 hover:bg-white">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <input value={sec.title} onChange={(e) => updateSection(sec.id, { title: e.target.value })} placeholder="Section Heading" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold" />
                    <input value={sec.subtitle || ''} onChange={(e) => updateSection(sec.id, { subtitle: e.target.value })} placeholder="Subtitle / Eyebrow" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
                    <textarea rows={2} value={sec.body || ''} onChange={(e) => updateSection(sec.id, { body: e.target.value })} placeholder="Section Body Copy..." className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        value={String(sec.data?.imageUrl || '')}
                        onChange={(e) => updateSection(sec.id, { data: { ...sec.data, imageUrl: e.target.value } })}
                        placeholder="Image URL (optional)"
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setPickerTarget({ kind: 'section', secId: sec.id })}
                        className="rounded-xl bg-[#0D326D] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Choose Image
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SPLIT-SCREEN LIVE PREVIEW & VERSION HISTORY */}
      {subTab === 'pages' && draftPage && livePreview && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase text-[#0D326D]">Live Preview — {draftPage.slug}</p>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setPreviewWidth('100%')} className={`rounded-lg p-1.5 ${previewWidth === '100%' ? 'bg-[#0D326D] text-white' : 'bg-slate-100'}`}><Monitor className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => setPreviewWidth('768px')} className={`rounded-lg p-1.5 ${previewWidth === '768px' ? 'bg-[#0D326D] text-white' : 'bg-slate-100'}`}><Tablet className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => setPreviewWidth('375px')} className={`rounded-lg p-1.5 ${previewWidth === '375px' ? 'bg-[#0D326D] text-white' : 'bg-slate-100'}`}><Smartphone className="h-3.5 w-3.5" /></button>
            </div>
          </div>
          <div className="flex justify-center overflow-x-auto rounded-xl border border-slate-200 bg-slate-100 p-2">
            <iframe
              key={`${draftPage.slug}-${previewNonce}`}
              title="Live CMS Preview"
              src={draftPage.slug}
              style={{ width: previewWidth }}
              className="h-[540px] rounded-lg bg-white shadow-sm"
            />
          </div>
          {revisions.length > 0 && (
            <div className="border-t border-slate-100 pt-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0D326D]"><History className="h-3.5 w-3.5" /> Version History</p>
              <div className="flex flex-wrap gap-2">
                {revisions.map((rev, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => { setDraftPage(rev.snapshot); onNotify(`Restored v${rev.version} into editor. Click Save & Publish to apply.`); }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold hover:border-[#0D326D]"
                  >
                    Restore v{rev.version} ({rev.savedAt})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. PAYLOAD-STYLE COLLECTIONS & REST API PLAYGROUND */}
      {subTab === 'api' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <h3 className="font-display text-base font-bold text-[#0D326D]">Registered CMS Collections</h3>
            <p className="text-xs text-slate-500">Click any collection to query its live REST endpoint.</p>
            {PAYLOAD_COLLECTIONS.map((col) => (
              <button
                key={col.slug}
                type="button"
                onClick={() => queryPayloadApi(col.slug)}
                className={`block w-full rounded-xl border p-3 text-left text-xs transition ${apiCollection === col.slug ? 'border-[#0D326D] bg-[#EEF4FB]' : 'border-slate-200 hover:bg-slate-50'}`}
              >
                <div className="flex justify-between font-bold text-[#0D326D]">
                  <span>{col.label}</span>
                  <span className="font-mono text-[10px] text-[#F97316]">/api/payload/{col.slug}</span>
                </div>
                <p className="mt-1 text-slate-600">{col.description}</p>
              </button>
            ))}
          </div>
          <div className="space-y-4 lg:col-span-7">
            {(apiCollection === 'facilities' || apiCollection === 'faculty' || apiCollection === 'achievements') && (
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="font-display text-base font-bold text-[#0D326D]">Manage {apiCollection.toUpperCase()} ({colDocs.length})</h3>
                <form onSubmit={addCollectionItem} className="grid gap-2 sm:grid-cols-3">
                  <input required placeholder={apiCollection === 'achievements' ? 'Award Title' : 'Name'} value={colNewTitle} onChange={(e) => setColNewTitle(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                  <input placeholder={apiCollection === 'facilities' ? 'Category' : apiCollection === 'faculty' ? 'Role' : 'Year (2026-27)'} value={colNewSub} onChange={(e) => setColNewSub(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                  <input placeholder={apiCollection === 'faculty' ? 'Department' : 'Description / Details'} value={colNewBody} onChange={(e) => setColNewBody(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                  <button type="submit" className="rounded-xl bg-[#0D326D] py-2 text-xs font-semibold text-white sm:col-span-3">+ Add to {apiCollection}</button>
                </form>
                <div className="max-h-52 space-y-1.5 overflow-y-auto text-xs">
                  {colDocs.map((doc) => (
                    <div key={String(doc.id)} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                      <span className="font-semibold text-[#0D326D]">{String(doc.name || doc.title || doc.id)}</span>
                      <button type="button" onClick={async () => { await fetch(`/api/payload/${apiCollection}?id=${encodeURIComponent(String(doc.id))}`, { method: 'DELETE' }); await queryPayloadApi(apiCollection); }} className="text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="rounded-2xl border border-slate-200 bg-[#082046] p-5 text-slate-100">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-xs text-[#F97316]">GET /api/payload/{apiCollection}?limit=20</span>
                <button type="button" onClick={() => queryPayloadApi(apiCollection)} className="rounded-lg bg-[#F97316] px-3 py-1 text-xs font-semibold text-white">Run Query</button>
              </div>
              <pre className="max-h-[360px] overflow-auto rounded-xl bg-black/40 p-4 font-mono text-[11px] text-emerald-200">
                {apiResult || 'Click a collection on the left or "Run Query" to inspect live JSON response.'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* 2. BLOG & NEWS STUDIO */}
      {subTab === 'blogs' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={saveBlog} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
            <h3 className="font-display text-lg font-bold text-[#0D326D]">
              {editingBlog.id ? 'Edit Blog Post' : 'Create New Blog / News Post'}
            </h3>
            <input required placeholder="Post Title" value={editingBlog.title || ''} onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            <div className="grid gap-3 sm:grid-cols-3">
              <input placeholder="URL Slug (auto if blank)" value={editingBlog.slug || ''} onChange={(e) => setEditingBlog({ ...editingBlog, slug: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <input placeholder="Category" value={editingBlog.category || ''} onChange={(e) => setEditingBlog({ ...editingBlog, category: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <select value={editingBlog.status || 'published'} onChange={(e) => setEditingBlog({ ...editingBlog, status: e.target.value as 'draft' | 'published' })} className="rounded-xl border border-slate-300 px-3 py-2 text-xs">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input placeholder="Featured Image URL" value={editingBlog.featuredImage || ''} onChange={(e) => setEditingBlog({ ...editingBlog, featuredImage: e.target.value })} className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <button type="button" onClick={() => setPickerTarget({ kind: 'blog' })} className="rounded-xl bg-[#EEF4FB] px-3 py-2 text-xs font-semibold text-[#0D326D]">Pick Image</button>
            </div>
            <input placeholder="Short Excerpt" value={editingBlog.excerpt || ''} onChange={(e) => setEditingBlog({ ...editingBlog, excerpt: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            <textarea required rows={6} placeholder="Full Article Content..." value={editingBlog.content || ''} onChange={(e) => setEditingBlog({ ...editingBlog, content: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            <div className="flex gap-2">
              <button type="submit" className="rounded-xl bg-[#0D326D] px-5 py-2.5 text-xs font-semibold text-white">
                {editingBlog.id ? 'Update Post' : 'Publish Blog Post'}
              </button>
              {editingBlog.id && (
                <button type="button" onClick={() => setEditingBlog({ title: '', slug: '', category: 'Campus News', excerpt: '', content: '', featuredImage: media[1]?.url || '', status: 'published' })} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold">
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <h3 className="font-display text-base font-bold text-[#0D326D]">All Published &amp; Draft Posts</h3>
            {blogs.map((b) => (
              <div key={b.id} className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs">
                <div>
                  <span className="font-bold uppercase text-[#F97316]">{b.status} • {b.category}</span>
                  <p className="font-bold text-[#0D326D]">{b.title}</p>
                  <Link href={`/news-events/${b.slug}`} target="_blank" className="text-[11px] text-slate-500 hover:underline">/news-events/{b.slug}</Link>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setEditingBlog(b)} className="rounded-lg bg-[#EEF4FB] px-2.5 py-1 font-semibold text-[#0D326D]">Edit</button>
                  <button type="button" onClick={async () => { await fetch(`/api/cms?entity=blog&id=${b.id}`, { method: 'DELETE' }); onNotify('Post deleted.'); await onRefresh(); }} className="rounded-lg border border-red-200 px-2 py-1 text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. MEDIA LIBRARY & FILE UPLOAD */}
      {subTab === 'media' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0D326D]">Upload &amp; Manage Images</h3>
              <p className="text-xs text-slate-500">Uploads are saved locally with automatic WebP optimization.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input placeholder="Alt text (SEO)" value={uploadAlt} onChange={(e) => setUploadAlt(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0D326D] px-4 py-2 text-xs font-semibold text-white">
                <Upload className="h-3.5 w-3.5" /> {uploading ? 'Uploading...' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {media.map((m) => (
              <div key={m.id} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.altText} className="h-28 w-full object-cover" />
                <div className="p-2 text-[11px]">
                  <p className="truncate font-semibold text-[#0D326D]">{m.filename}</p>
                  <p className="truncate text-slate-500">{m.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. FAQS & TESTIMONIALS */}
      {subTab === 'faqs' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-display text-base font-bold text-[#0D326D]">Manage FAQs ({faqs.length})</h3>
            <form onSubmit={addFaq} className="space-y-2 rounded-xl bg-slate-50 p-3">
              <input required placeholder="Question" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
              <textarea required rows={2} placeholder="Answer" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
              <button type="submit" className="rounded-lg bg-[#0D326D] px-4 py-1.5 text-xs font-semibold text-white">+ Add FAQ</button>
            </form>
            <div className="space-y-2 text-xs">
              {faqs.map((f) => (
                <div key={f.id} className="flex justify-between gap-2 rounded-xl border border-slate-200 p-3">
                  <div>
                    <p className="font-bold text-[#0D326D]">{f.question}</p>
                    <p className="text-slate-600">{f.answer}</p>
                  </div>
                  <button type="button" onClick={async () => { await fetch(`/api/cms?entity=faq&id=${f.id}`, { method: 'DELETE' }); await onRefresh(); }} className="text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-display text-base font-bold text-[#0D326D]">Parent Testimonials ({testimonials.length})</h3>
            <form onSubmit={addTestimonial} className="space-y-2 rounded-xl bg-slate-50 p-3">
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Parent Name" value={newTest.authorName} onChange={(e) => setNewTest({ ...newTest, authorName: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
                <input placeholder="Relation / Grade" value={newTest.relation} onChange={(e) => setNewTest({ ...newTest, relation: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
              </div>
              <textarea required rows={2} placeholder="Parent Quote" value={newTest.quote} onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
              <button type="submit" className="rounded-lg bg-[#F97316] px-4 py-1.5 text-xs font-semibold text-white">+ Add Testimonial</button>
            </form>
            <div className="space-y-2 text-xs">
              {testimonials.map((t) => (
                <div key={t.id} className="flex justify-between gap-2 rounded-xl border border-slate-200 p-3">
                  <div>
                    <p className="font-bold text-[#0D326D]">{t.authorName} ({t.relation})</p>
                    <p className="text-slate-600">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <button type="button" onClick={async () => { await fetch(`/api/cms?entity=testimonial&id=${t.id}`, { method: 'DELETE' }); await onRefresh(); }} className="text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MEDIA PICKER MODAL */}
      {pickerTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[80vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0D326D]">Select Image from Media Library</h3>
              <button type="button" onClick={() => setPickerTarget(null)} className="rounded-lg border px-3 py-1 text-xs">Close</button>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {media.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (pickerTarget.kind === 'blog') {
                      setEditingBlog({ ...editingBlog, featuredImage: m.url });
                    } else if (draftPage) {
                      const sec = draftPage.sections.find((s) => s.id === pickerTarget.secId);
                      if (sec) updateSection(sec.id, { data: { ...sec.data, imageUrl: m.url } });
                    }
                    setPickerTarget(null);
                  }}
                  className="overflow-hidden rounded-xl border border-slate-200 text-left hover:border-[#0D326D]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.altText} className="h-24 w-full object-cover" />
                  <p className="truncate p-1.5 text-[10px] font-semibold">{m.filename}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
