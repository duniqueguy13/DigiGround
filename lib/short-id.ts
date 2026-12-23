import crypto from 'crypto';
export function shortId(len = 8): string {
  return crypto.randomBytes(16).toString('base64url').replace(/[-_]/g, '').slice(0, len);
}
