import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { shortId } from '@/lib/short-id';
import { bunnyEnabled, uploadBuffer, cdnUrl } from '@/lib/bunny';
import { db, saveDb } from '@/lib/db';
import path from 'path';
import fs from 'fs';

export const runtime = 'nodejs';

const MAX_FILE_MB    = Number(process.env.MAX_FILE_MB    || 2048);
const LOCAL_STORAGE  = path.join(process.cwd(), 'storage');

export async function POST(req: NextRequest) {
  try {
    const form   = await req.formData();
    const file   = form.get('file') as File | null;
    const expDays= Number(form.get('expirationDays') || '7');

    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });
    if (file.size > MAX_FILE_MB * 1024 * 1024)
      return NextResponse.json({ error: `File exceeds ${MAX_FILE_MB} MB` }, { status: 413 });

    const id         = randomUUID();
    const code       = shortId(8);
    const safeName   = path.basename(file.name).replace(/[^\w.\-]/g, '_').slice(0, 200);
    const remotePath = `dg/${id}/${safeName}`;
    const buf        = Buffer.from(await file.arrayBuffer());
    const expiresAt  = expDays > 0
      ? new Date(Date.now() + expDays * 86_400_000).toISOString()
      : null;

    let storedRemote = false;
    if (bunnyEnabled) {
      try { await uploadBuffer(buf, remotePath); storedRemote = true; }
      catch (e) { console.error('bunny upload failed:', (e as Error).message); }
    }

    let localPath: string | null = null;
    if (!storedRemote) {
      fs.mkdirSync(LOCAL_STORAGE, { recursive: true });
      localPath = path.join(LOCAL_STORAGE, `${id}_${safeName}`);
      fs.writeFileSync(localPath, buf);
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3044';
    const deliveryUrl = storedRemote
      ? cdnUrl(remotePath, 3600)
      : `/api/drop/local/${id}_${safeName}`;

    db.files[id] = {
      id, code, name: file.name.slice(0, 200),
      size: file.size, mime: file.type || 'application/octet-stream',
      remotePath: storedRemote ? remotePath : null,
      localPath, uploadedAt: new Date().toISOString(),
      expiresAt, bundleId: null,
    };
    saveDb();

    return NextResponse.json({
      id, code,
      name:      file.name,
      size:      file.size,
      mime:      file.type,
      url:       deliveryUrl,
      shareUrl:  `${appUrl}/f/${code}`,
      expiresAt,
    });
  } catch (err) {
    console.error('upload error:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
