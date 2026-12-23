import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import crypto from 'crypto';
import { shortId } from '@/lib/short-id';
import { db, saveDb } from '@/lib/db';

export const runtime = 'nodejs';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3044';

export async function POST(req: NextRequest) {
  const { title } = await req.json().catch(() => ({}));
  const id = randomUUID();
  const lib = {
    id, code: shortId(10),
    title: String(title || 'My Library').slice(0, 150),
    bundleIds: [],
    manageToken: crypto.randomBytes(24).toString('base64url'),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.libraries[id] = lib;
  saveDb();
  return NextResponse.json({
    id, code: lib.code, title: lib.title,
    manageToken: lib.manageToken,
    url: `${APP_URL}/lib/${lib.code}`,
  });
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  if (!code) return NextResponse.json({ error: 'code required' }, { status: 400 });
  const lib = Object.values(db.libraries).find((l) => l.code === code);
  if (!lib) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const bundles = lib.bundleIds.map((id) => db.bundles[id]).filter(Boolean).map((b) => ({
    id: b.id, code: b.code, title: b.title, fileCount: b.fileIds.length,
    url: `${APP_URL}/b/${b.code}`, createdAt: b.createdAt,
  }));
  return NextResponse.json({
    code: lib.code, title: lib.title,
    createdAt: lib.createdAt, updatedAt: lib.updatedAt,
    bundleCount: lib.bundleIds.length, bundles,
  });
}
