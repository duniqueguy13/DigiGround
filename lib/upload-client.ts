'use client';
// Client-side upload helper: POSTs to /api/drop/upload with XHR for progress.

export interface UploadResult {
  id:         string;
  code:       string;
  name:       string;
  size:       number;
  mime:       string;
  url:        string;         // CDN / delivery URL
  shareUrl:   string;         // /f/<code>
  expiresAt?: string;
}

export interface UploadOptions {
  file:            File;
  expirationDays?: number;
  onProgress?:     (pct: number) => void;
}

export function uploadFile(opts: UploadOptions): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const { file, expirationDays = 7, onProgress } = opts;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('expirationDays', String(expirationDays));

    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress)
        onProgress(Math.round((e.loaded / e.total) * 100));
    });
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { resolve(JSON.parse(xhr.responseText)); }
        catch { reject(new Error('Bad upload response')); }
      } else {
        try { reject(new Error(JSON.parse(xhr.responseText).error || 'Upload failed')); }
        catch { reject(new Error(`Upload failed: ${xhr.status}`)); }
      }
    });
    xhr.addEventListener('error', () => reject(new Error('Network error')));
    xhr.open('POST', '/api/drop/upload');
    xhr.send(fd);
  });
}
