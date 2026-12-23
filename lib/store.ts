/**
 * Unified KV store adapter.
 *
 * - On Vercel: uses @vercel/kv (Redis) when KV_REST_API_URL is set.
 * - Everywhere else: falls back to the JSON file store (lib/db.ts).
 *
 * Usage: import { store } from '@/lib/store'
 *   store.get<T>(key)         -> T | null
 *   store.set(key, value)     -> void
 *   store.del(key)            -> void
 *   store.keys(prefix)        -> string[]
 */

import type { FileRecord, BundleRecord, LibraryRecord } from './db';

export type { FileRecord, BundleRecord, LibraryRecord };

const isVercelKV = Boolean(process.env.KV_REST_API_URL);

// ── Vercel KV path ────────────────────────────────────────────────────────────
let kv: any = null;

async function getKv() {
  if (!kv) kv = await import('@vercel/kv').then((m) => m.kv);
  return kv;
}

async function kvGet<T>(key: string): Promise<T | null> {
  return (await getKv()).get<T>(key);
}
async function kvSet(key: string, value: unknown): Promise<void> {
  await (await getKv()).set(key, value);
}
async function kvDel(key: string): Promise<void> {
  await (await getKv()).del(key);
}
async function kvKeys(prefix: string): Promise<string[]> {
  return (await getKv()).keys(`${prefix}*`);
}

// ── JSON file store path ──────────────────────────────────────────────────────
import { db, saveDb } from './db';

function localGet<T>(key: string): T | null {
  const [ns, id] = key.split(':');
  if (ns === 'file')    return (db.files[id]     as unknown as T) ?? null;
  if (ns === 'bundle')  return (db.bundles[id]   as unknown as T) ?? null;
  if (ns === 'library') return (db.libraries[id] as unknown as T) ?? null;
  return null;
}
function localSet(key: string, value: unknown): void {
  const [ns, id] = key.split(':');
  if (ns === 'file')    db.files[id]     = value as FileRecord;
  if (ns === 'bundle')  db.bundles[id]   = value as BundleRecord;
  if (ns === 'library') db.libraries[id] = value as LibraryRecord;
  saveDb();
}
function localDel(key: string): void {
  const [ns, id] = key.split(':');
  if (ns === 'file')    delete db.files[id];
  if (ns === 'bundle')  delete db.bundles[id];
  if (ns === 'library') delete db.libraries[id];
  saveDb();
}
function localKeys(prefix: string): string[] {
  const ns = prefix.replace(':', '');
  if (ns === 'file')    return Object.keys(db.files).map((k)    => `file:${k}`);
  if (ns === 'bundle')  return Object.keys(db.bundles).map((k)  => `bundle:${k}`);
  if (ns === 'library') return Object.keys(db.libraries).map((k)=> `library:${k}`);
  return [];
}

// ── Public API ────────────────────────────────────────────────────────────────
export const store = {
  async get<T>(key: string): Promise<T | null> {
    return isVercelKV ? kvGet<T>(key) : localGet<T>(key);
  },
  async set(key: string, value: unknown): Promise<void> {
    isVercelKV ? await kvSet(key, value) : localSet(key, value);
  },
  async del(key: string): Promise<void> {
    isVercelKV ? await kvDel(key) : localDel(key);
  },
  async keys(prefix: string): Promise<string[]> {
    return isVercelKV ? kvKeys(prefix) : localKeys(prefix);
  },
};
