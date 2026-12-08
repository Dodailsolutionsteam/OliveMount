import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { requirePermission } from '@/lib/auth/server';
import { appendAudit, updateDb } from '@/lib/db/store';

export async function POST(req: NextRequest) {
  const auth = await requirePermission('cms.write');
  if (!auth.ok) return auth.response;

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const altText = String(formData.get('altText') || '').trim();
    const category = String(formData.get('category') || 'Custom Upload').trim();

    if (!file) {
      return NextResponse.json({ ok: false, error: 'No file provided' }, { status: 400 });
    }
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ ok: false, error: 'Only image files are supported' }, { status: 400 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: 'Max file size is 10 MB' }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const stem = path.basename(safeName, path.extname(safeName));
    const ext = path.extname(safeName) || '.png';
    const unique = `${stem}_${Date.now()}`;
    const uploadDir = path.join(process.cwd(), 'public', 'media', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });

    const origFilename = `${unique}${ext}`;
    const origPath = path.join(uploadDir, origFilename);
    await fs.writeFile(origPath, buf);

    let webpUrl: string | undefined;
    try {
      const webpFilename = `${unique}.webp`;
      await sharp(buf).webp({ quality: 82 }).toFile(path.join(uploadDir, webpFilename));
      webpUrl = `/media/uploads/${webpFilename}`;
    } catch {}

    const asset = {
      id: `med-${Date.now()}`,
      folder: 'uploads',
      filename: origFilename,
      url: `/media/uploads/${origFilename}`,
      webpUrl,
      mimeType: file.type,
      bytes: file.size,
      altText: altText || stem,
      category,
    };

    updateDb((db) => {
      db.media.unshift(asset);
      appendAudit(db, auth.user.id, auth.user.fullName, 'MEDIA_UPLOADED', 'media', asset.id, `Uploaded ${origFilename}`);
    });

    return NextResponse.json({ ok: true, data: asset }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Upload failed' }, { status: 500 });
  }
}
