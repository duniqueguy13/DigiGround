/**
 * bunny.net adapter: Edge Storage uploads + CDN delivery + optional Token Auth signing.
 * Server-side only – never import in client components.
 */
import fs from 'fs';
import crypto from 'crypto';

const API_KEY  = process.env.BUNNY_STORAGE_API_KEY || '';
const ZONE     = process.env.BUNNY_STORAGE_ZONE    || '';
const CDN_HOST = (process.env.BUNNY_CDN_HOST        || '').replace(/\/+$/, '');
const TOKEN_KEY= process.env.BUNNY_TOKEN_AUTH_KEY   || '';

export const bunnyEnabled = Boolean(API_KEY && ZONE && CDN_HOST);

async function storageRequest(method: string, remotePath: string, body?: Buffer) {
  const url = `https://storage.bunnycdn.com/${encodeURIComponent(ZONE)}/${remotePath}`;
  const res  = await fetch(url, {
    method,
    headers: {
      AccessKey: API_KEY,
      ...(body ? { 'Content-Type': 'application/octet-stream' } : {}),
    },
    body: body as BodyInit | undefined,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`bunny ${method} ${remotePath}: ${res.status} ${text.slice(0, 200)}`);
  }
}

export async function uploadBuffer(buf: Buffer, remotePath: string): Promise<void> {
  await storageRequest('PUT', remotePath, buf);
}

export async function deleteRemote(remotePath: string): Promise<void> {
  await storageRequest('DELETE', remotePath);
}

function signedUrl(remotePath: string, expiresSec: number): string {
  const expires  = Math.floor(Date.now() / 1000) + expiresSec;
  const keyBuf   = Buffer.from(TOKEN_KEY, 'base64');
  const hash     = crypto.createHash('sha256');
  hash.update(keyBuf);
  hash.update(`/${remotePath}`);
  hash.update(String(expires));
  const token = hash.digest('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `https://${CDN_HOST}/${remotePath}?token=${token}&expires=${expires}`;
}

export function cdnUrl(remotePath: string, expiresSec = 3600): string {
  if (!CDN_HOST) return '';
  if (TOKEN_KEY) return signedUrl(remotePath, expiresSec);
  return `https://${CDN_HOST}/${remotePath}`;
}
