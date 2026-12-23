import { NextResponse } from 'next/server';
import { bunnyEnabled } from '@/lib/bunny';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

export function GET() {
  return NextResponse.json({
    ok:        true,
    bunny:     bunnyEnabled ? 'enabled' : 'local-fallback',
    files:     Object.keys(db.files).length,
    bundles:   Object.keys(db.bundles).length,
    libraries: Object.keys(db.libraries).length,
  });
}
