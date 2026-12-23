import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import crypto from 'crypto';
import { shortId } from '@/lib/short-id';
import { db, saveDb } from '@/lib/db';

export const runtime = 'nodejs';

const MAX_BUNDLE_FILES = Number(process.env.MAX_BUNDLE_FILES || 150);
const APP_URL          = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3044';

export async function POST(req: NextRequest) {
  try {
    const body        = await req.json();
    const { title, fileIds, libraryCode } = body || {};
    const ids: string[] = Array.isArray(fileIds) ? fileIds.slice(0, MAX_BUNDLE_FILES) : [];
    if (!ids.length) return NextResponse.json({ error: 'Needs at least one file' }, { status: 400 });

    const files = ids.map((id) => db.files[id]).filter(Boolean);
    if (files.length !== ids.length)
      return NextResponse.json({ error: 'Unknown file id' }, { status: 400 });

    let lib = null;
    if (libraryCode) {
      lib = Object.values(db.libraries).find((l) => l.code === libraryCode);
      if (!lib) return NextResponse.json({ error: 'Library not found' }, { status: 404 });
      const token = req.headers.get('x-manage-token') || '';
      const libTok = Buffer.from(String(lib.manageToken));
      const inTok  = Buffer.from(String(token));
      if (libTok.length !== inTok.length || !crypto.timingSafeEqual(libTok, inTok))
        return NextResponse.json({ error: 'Wrong library token' }, { status: 403 });
    }

    const id = randomUUID();
    const bundle = {
      id, code: shortId(10),
      title: String(title || 'DigiBundle').slice(0, 150),
      fileIds: ids,
      libraryId: lib ? lib.id : null,
      manageToken: crypto.randomBytes(24).toString('base64url'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.bundles[id] = bundle;
    files.forEach((f) => { f.bundleId = id; });
    if (lib) lib.bundleIds.push(id);
    saveDb();

    return NextResponse.json({
      id, code: bundle.code, title: bundle.title,
      manageToken: bundle.manageToken,
      url: `${APP_URL}/b/${bundle.code}`,
      libraryUrl: lib ? `${APP_URL}/lib/${lib.code}` : null,
    });
  } catch (e) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
