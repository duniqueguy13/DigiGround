import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { bunnyEnabled, cdnUrl } from '@/lib/bunny';

export const runtime = 'nodejs';

export async function GET(
  _req: NextRequest,
  { params }: { params: { fileId: string } }
) {
  // fileId is the short code
  const record = Object.values(db.files).find((f) => f.code === params.fileId);
  if (!record) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (record.expiresAt && new Date(record.expiresAt) < new Date())
    return NextResponse.json({ error: 'File expired' }, { status: 410 });

  const url = record.remotePath && bunnyEnabled
    ? cdnUrl(record.remotePath, 3600)
    : record.localPath ? `/api/drop/local/${record.id}` : null;

  if (!url) return NextResponse.json({ error: 'File not available' }, { status: 404 });

  return NextResponse.redirect(url, 302);
}
