import { NextRequest, NextResponse } from 'next/server';
import { db, FileRecord } from '@/lib/db';
import { bunnyEnabled, cdnUrl } from '@/lib/bunny';

export const runtime = 'nodejs';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3044';

function fileOut(f: FileRecord) {
  const url = f.remotePath && bunnyEnabled
    ? cdnUrl(f.remotePath, 3600)
    : `/api/drop/local/${f.id}`;
  return {
    id: f.id, code: f.code, name: f.name,
    size: f.size, mime: f.mime,
    url, shareUrl: `${APP_URL}/f/${f.code}`,
    uploadedAt: f.uploadedAt, expiresAt: f.expiresAt,
  };
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  if (!code) return NextResponse.json({ error: 'code required' }, { status: 400 });

  const bundle = Object.values(db.bundles).find((b) => b.code === code);
  if (bundle) {
    const lib = bundle.libraryId ? db.libraries[bundle.libraryId] : null;
    return NextResponse.json({
      type: 'bundle', code: bundle.code, title: bundle.title,
      createdAt: bundle.createdAt, updatedAt: bundle.updatedAt,
      libraryCode: lib?.code ?? null,
      libraryTitle: lib?.title ?? null,
      libraryUrl: lib ? `${APP_URL}/lib/${lib.code}` : null,
      files: bundle.fileIds.map((id) => db.files[id]).filter(Boolean).map((f) => fileOut(f as FileRecord)),
    });
  }

  const file = Object.values(db.files).find((f) => f.code === code);
  if (file) return NextResponse.json({ type: 'file', ...fileOut(file) });

  return NextResponse.json({ error: 'Not found' }, { status: 404 });
}
