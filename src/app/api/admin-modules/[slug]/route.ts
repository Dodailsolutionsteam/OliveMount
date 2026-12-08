import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth/server';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';
import { AdminModuleItem } from '@/lib/cms/admin-modules';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requirePermission('cms.read');
  if (!auth.ok) return auth.response;

  const { slug } = await params;
  const db = readDb();
  const items = db.adminModules[slug] || [];
  return NextResponse.json({ ok: true, slug, data: items, items });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requirePermission('cms.write');
  if (!auth.ok) return auth.response;

  const { slug } = await params;
  const body = (await req.json().catch(() => null)) as Partial<AdminModuleItem> | null;
  if (!body?.title) return NextResponse.json({ ok: false, error: 'Title is required' }, { status: 400 });

  const item: AdminModuleItem = {
    id: `${slug}-${Date.now()}`,
    title: String(body.title).trim(),
    subtitle: body.subtitle ? String(body.subtitle) : undefined,
    category: body.category ? String(body.category) : undefined,
    year: body.year ? String(body.year) : undefined,
    image: body.image ? String(body.image) : undefined,
    url: body.url ? String(body.url) : undefined,
    details: body.details ? String(body.details) : undefined,
    sortOrder: Number(body.sortOrder || 1),
    status: body.status === 'InActive' ? 'InActive' : 'Active',
  };

  updateDb((db) => {
    if (!db.adminModules[slug]) db.adminModules[slug] = [];
    db.adminModules[slug].unshift(item);
    appendAudit(db, auth.user.id, auth.user.fullName, 'ADMIN_MODULE_CREATE', slug, item.id, `Created ${item.title}`);
  });

  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, data: item, item }, { status: 201 });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requirePermission('cms.write');
  if (!auth.ok) return auth.response;

  const { slug } = await params;
  const body = (await req.json().catch(() => null)) as Partial<AdminModuleItem> | null;
  if (!body?.id) return NextResponse.json({ ok: false, error: 'Missing item id' }, { status: 400 });

  let updated = false;
  updateDb((db) => {
    const list = db.adminModules[slug] || [];
    const idx = list.findIndex((i) => i.id === body.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...body };
      updated = true;
      appendAudit(db, auth.user.id, auth.user.fullName, 'ADMIN_MODULE_UPDATE', slug, body.id!, `Updated ${list[idx].title}`);
    }
  });

  if (!updated) return NextResponse.json({ ok: false, error: 'Item not found' }, { status: 404 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requirePermission('cms.write');
  if (!auth.ok) return auth.response;

  const { slug } = await params;
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 });

  updateDb((db) => {
    if (db.adminModules[slug]) {
      db.adminModules[slug] = db.adminModules[slug].filter((i) => i.id !== id);
      appendAudit(db, auth.user.id, auth.user.fullName, 'ADMIN_MODULE_DELETE', slug, id, `Deleted ${slug}/${id}`);
    }
  });

  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}
