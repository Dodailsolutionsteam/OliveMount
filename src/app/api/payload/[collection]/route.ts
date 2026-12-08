import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth/server';
import { appendAudit, readDb, updateDb } from '@/lib/db/store';

export async function GET(req: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  const auth = await requirePermission('cms.read');
  if (!auth.ok) return auth.response;

  const { collection } = await params;
  const q = (req.nextUrl.searchParams.get('q') || '').trim().toLowerCase();
  const limit = Math.min(100, Math.max(1, Number(req.nextUrl.searchParams.get('limit') || 50)));
  const page = Math.max(1, Number(req.nextUrl.searchParams.get('page') || 1));

  const db = readDb();
  let docs: Record<string, unknown>[] = [];

  if (collection === 'pages') docs = db.cmsPages as unknown as Record<string, unknown>[];
  else if (collection === 'blogs') docs = db.blogs as unknown as Record<string, unknown>[];
  else if (collection === 'media') docs = db.media as unknown as Record<string, unknown>[];
  else if (collection === 'faqs') docs = db.faqs as unknown as Record<string, unknown>[];
  else if (collection === 'testimonials') docs = db.testimonials as unknown as Record<string, unknown>[];
  else if (collection === 'facilities') docs = db.facilities as unknown as Record<string, unknown>[];
  else if (collection === 'faculty') docs = db.faculty as unknown as Record<string, unknown>[];
  else if (collection === 'achievements') docs = db.achievements as unknown as Record<string, unknown>[];
  else return NextResponse.json({ ok: false, error: `Unknown collection: ${collection}` }, { status: 404 });

  if (q) {
    docs = docs.filter((d) => JSON.stringify(d).toLowerCase().includes(q));
  }

  const totalDocs = docs.length;
  const totalPages = Math.max(1, Math.ceil(totalDocs / limit));
  const paged = docs.slice((page - 1) * limit, page * limit);

  return NextResponse.json({
    ok: true,
    collection,
    docs: paged,
    totalDocs,
    limit,
    page,
    totalPages,
  });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  const auth = await requirePermission('cms.write');
  if (!auth.ok) return auth.response;

  const { collection } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });

  const id = `${collection}-${Date.now()}`;
  const now = new Date().toISOString();

  if (collection === 'facilities') {
    const name = String(body.name || '').trim();
    if (!name) return NextResponse.json({ ok: false, error: 'Facility name required' }, { status: 400 });
    const doc = {
      id,
      slug: String(body.slug || name).toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      name,
      category: String(body.category || 'Campus'),
      image: String(body.image || '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg'),
      summary: String(body.summary || ''),
    };
    updateDb((db) => {
      db.facilities.unshift(doc);
      appendAudit(db, auth.user.id, auth.user.fullName, 'PAYLOAD_CREATE', collection, id, `Created facility: ${doc.name}`);
    });
    return NextResponse.json({ ok: true, doc }, { status: 201 });
  }

  if (collection === 'faculty') {
    const name = String(body.name || '').trim();
    if (!name) return NextResponse.json({ ok: false, error: 'Faculty name required' }, { status: 400 });
    const doc = {
      id,
      name,
      role: String(body.role || 'Educator'),
      qualification: String(body.qualification || 'B.Ed.'),
      email: String(body.email || 'info@olivemountglobalschool.com'),
      department: String(body.department || 'Academics'),
      photo: String(body.photo || '/media/migrated/olivemountschool_com/images/team_1_242beff3.jpg'),
    };
    updateDb((db) => {
      db.faculty.unshift(doc);
      appendAudit(db, auth.user.id, auth.user.fullName, 'PAYLOAD_CREATE', collection, id, `Added faculty: ${doc.name}`);
    });
    return NextResponse.json({ ok: true, doc }, { status: 201 });
  }

  if (collection === 'achievements') {
    const title = String(body.title || '').trim();
    if (!title) return NextResponse.json({ ok: false, error: 'Achievement title required' }, { status: 400 });
    const doc = {
      id,
      year: String(body.year || '2026-27'),
      title,
      detail: String(body.detail || ''),
    };
    updateDb((db) => {
      db.achievements.unshift(doc);
      appendAudit(db, auth.user.id, auth.user.fullName, 'PAYLOAD_CREATE', collection, id, `Added achievement: ${doc.title}`);
    });
    return NextResponse.json({ ok: true, doc }, { status: 201 });
  }

  if (collection === 'faqs') {
    const doc = { id, category: String(body.category || 'Admissions'), question: String(body.question || ''), answer: String(body.answer || ''), isPublished: true };
    updateDb((db) => {
      db.faqs.unshift(doc);
      appendAudit(db, auth.user.id, auth.user.fullName, 'PAYLOAD_CREATE', collection, id, `Created FAQ: ${doc.question}`);
    });
    return NextResponse.json({ ok: true, doc }, { status: 201 });
  }

  if (collection === 'testimonials') {
    const doc = { id, authorName: String(body.authorName || ''), relation: String(body.relation || 'Parent'), quote: String(body.quote || ''), rating: Number(body.rating || 5), isPublished: true };
    updateDb((db) => {
      db.testimonials.unshift(doc);
      appendAudit(db, auth.user.id, auth.user.fullName, 'PAYLOAD_CREATE', collection, id, `Created testimonial by ${doc.authorName}`);
    });
    return NextResponse.json({ ok: true, doc }, { status: 201 });
  }

  if (collection === 'blogs') {
    const title = String(body.title || '').trim();
    const slug = String(body.slug || title).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || id;
    const doc = {
      id,
      slug,
      title,
      category: String(body.category || 'Campus News'),
      excerpt: String(body.excerpt || title),
      content: String(body.content || ''),
      featuredImage: String(body.featuredImage || '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg'),
      author: auth.user.fullName,
      status: (body.status === 'draft' ? 'draft' : 'published') as 'draft' | 'published',
      publishedAt: now,
    };
    updateDb((db) => {
      db.blogs.unshift(doc);
      appendAudit(db, auth.user.id, auth.user.fullName, 'PAYLOAD_CREATE', collection, id, `Created post: ${doc.title}`);
    });
    return NextResponse.json({ ok: true, doc }, { status: 201 });
  }

  return NextResponse.json({ ok: false, error: `Create via /api/cms for ${collection}` }, { status: 400 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  const auth = await requirePermission('cms.write');
  if (!auth.ok) return auth.response;

  const { collection } = await params;
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 });

  updateDb((db) => {
    if (collection === 'blogs') db.blogs = db.blogs.filter((b) => b.id !== id);
    else if (collection === 'faqs') db.faqs = db.faqs.filter((f) => f.id !== id);
    else if (collection === 'testimonials') db.testimonials = db.testimonials.filter((t) => t.id !== id);
    else if (collection === 'facilities') db.facilities = db.facilities.filter((f) => f.id !== id);
    else if (collection === 'faculty') db.faculty = db.faculty.filter((f) => f.id !== id);
    else if (collection === 'achievements') db.achievements = db.achievements.filter((a) => a.id !== id);
    else if (collection === 'pages' && id !== 'page-home') db.cmsPages = db.cmsPages.filter((p) => p.id !== id);
    appendAudit(db, auth.user.id, auth.user.fullName, 'PAYLOAD_DELETE', collection, id, `Deleted ${collection}/${id}`);
  });

  return NextResponse.json({ ok: true });
}
