/**
 * Unified KV store adapter.
 *
 * - On Vercel: uses Upstash/Vercel KV REST API when KV_REST_API_URL + KV_REST_API_TOKEN are set.
 * - Everywhere else: falls back to the JSON file store (lib/db.ts).
 */

import type { FileRecord, BundleRecord, LibraryRecord } from './db';
export type { FileRecord, BundleRecord, LibraryRecord };

const KV_URL   = process.env.KV_REST_API_URL   || '';
const KV_TOKEN = process.env.KV_REST_API_TOKEN || '';
const isKV     = Boolean(KV_URL && KV_TOKEN);

// ── Upstash/Vercel KV REST path ───────────────────────────────────────────────
async function kvFetch(cmd: string[]) {
  const res = await fetch(`${KV_URL}/${cmd.map(encodeURIComponent).join('/')}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
  });
  const json = await res.json() as { result: unknown };
  return json.result;
}

async function kvGet<T>(key: string): Promise<T | null> {
  const raw = await kvFetch(['GET', key]);
  if (!raw) return null;
  try { return JSON.parse(raw as string) as T; } catch { return raw as T; }
}
async function kvSet(key: string, value: unknown): Promise<void> {
  await kvFetch(['SET', key, JSON.stringify(value)]);
}
async function kvDel(key: string): Promise<void> {
  await kvFetch(['DEL', key]);
}
async function kvKeys(prefix: string): Promise<string[]> {
  const raw = await kvFetch(['KEYS', `${prefix}*`]);
  return Array.isArray(raw) ? (raw as string[]) : [];
}

// ── JSON file store path ──────────────────────────────────────────────────────
import { db, saveDb } from './db';

function localGet<T>(key: string): T | null {
  const idx = key.indexOf(':');
  const ns  = key.slice(0, idx);
  const id  = key.slice(idx + 1);
  if (ns === 'file')    return (db.files[id]     as unknown as T) ?? null;
  if (ns === 'bundle')  return (db.bundles[id]   as unknown as T) ?? null;
  if (ns === 'library') return (db.libraries[id] as unknown as T) ?? null;
  return null;
}
function localSet(key: string, value: unknown): void {
  const idx = key.indexOf(':');
  const ns  = key.slice(0, idx);
  const id  = key.slice(idx + 1);
  if (ns === 'file')    db.files[id]     = value as FileRecord;
  if (ns === 'bundle')  db.bundles[id]   = value as BundleRecord;
  if (ns === 'library') db.libraries[id] = value as LibraryRecord;
  saveDb();
}
function localDel(key: string): void {
  const idx = key.indexOf(':');
  const ns  = key.slice(0, idx);
  const id  = key.slice(idx + 1);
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
    return isKV ? kvGet<T>(key) : localGet<T>(key);
  },
  async set(key: string, value: unknown): Promise<void> {
    isKV ? await kvSet(key, value) : localSet(key, value);
  },
  async del(key: string): Promise<void> {
    isKV ? await kvDel(key) : localDel(key);
  },
  async keys(prefix: string): Promise<string[]> {
    return isKV ? kvKeys(prefix) : localKeys(prefix);
  },
};
