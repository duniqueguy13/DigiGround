'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadFile, type UploadResult } from '@/lib/upload-client';

interface UploadZoneProps {
  onUploadComplete: (file: UploadResult) => void;
}

interface FileEntry {
  id:       string;
  file:     File;
  progress: number;
  status:   'pending' | 'uploading' | 'done' | 'error';
  error?:   string;
  preview?: string;
}

function fmt(n: number) {
  const u = ['B','KB','MB','GB']; let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(1)} ${u[i]}`;
}

async function makePreview(file: File): Promise<string | undefined> {
  if (!file.type.startsWith('image/')) return undefined;
  return new Promise((res) => {
    const r = new FileReader();
    r.onload = (e) => res(e.target?.result as string);
    r.readAsDataURL(file);
  });
}

export default function UploadZone({ onUploadComplete }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [entries,  setEntries]  = useState<FileEntry[]>([]);
  const inputRef  = useRef<HTMLInputElement>(null);

  const updateEntry = (id: string, patch: Partial<FileEntry>) =>
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const processFiles = useCallback(async (files: FileList) => {
    const list: FileEntry[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      list.push({
        id: `${Date.now()}-${i}`,
        file: f,
        progress: 0,
        status: 'pending',
        preview: await makePreview(f),
      });
    }
    setEntries((prev) => [...prev, ...list]);
    for (const entry of list) {
      updateEntry(entry.id, { status: 'uploading' });
      try {
        const result = await uploadFile({
          file: entry.file,
          expirationDays: 30,
          onProgress: (p) => updateEntry(entry.id, { progress: p }),
        });
        updateEntry(entry.id, { status: 'done', progress: 100 });
        setTimeout(() => onUploadComplete(result), 400);
      } catch (err) {
        updateEntry(entry.id, { status: 'error', error: (err as Error).message });
      }
    }
  }, [onUploadComplete]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    if (e.dataTransfer.files.length) processFiles(e.dataTransfer.files);
  }, [processFiles]);

  return (
    <div>
      {/* Drop target */}
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        animate={{ scale: dragging ? 1.02 : 1 }}
        className={`
          relative cursor-pointer rounded-2xl p-12 text-center border-2 border-dashed
          transition-colors duration-200 backdrop-blur-sm
          ${dragging
            ? 'border-[#c0392b] bg-[#c0392b]/5'
            : 'border-[#2a2a2a] bg-[#0d0d0d] hover:border-[#c0392b]/50 hover:bg-[#111]'}
        `}
      >
        {dragging && (
          <motion.div
            className="absolute inset-0 rounded-2xl"
            animate={{ opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ background: 'radial-gradient(circle, #c0392b 0%, transparent 70%)' }}
          />
        )}
        <div className="relative z-10">
          <Upload className={`w-14 h-14 mx-auto mb-4 ${dragging ? 'text-[#e74c3c]' : 'text-[#c0392b]'}`} />
          <h3 className="text-xl font-bold mb-1 text-white">
            {dragging ? 'Drop to upload' : 'Drag & Drop'}
          </h3>
          <p className="text-[#555] text-sm">or click to browse — multiple files supported</p>
        </div>
        <input ref={inputRef} type="file" multiple className="hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)} />
      </motion.div>

      {/* File list */}
      <AnimatePresence>
        {entries.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mt-5 space-y-2"
          >
            {entries.map((e) => (
              <motion.li key={e.id}
                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}
                className="relative overflow-hidden rounded-xl border border-[#1f1f1f] bg-[#0d0d0d] p-3 flex items-center gap-3"
              >
                {/* progress fill */}
                <motion.div className="absolute inset-0 bg-[#c0392b]/10"
                  initial={{ width: 0 }}
                  animate={{ width: `${e.progress}%` }}
                  transition={{ duration: 0.3 }} />
                <div className="relative z-10 flex items-center gap-3 w-full">
                  {e.preview
                    ? <img src={e.preview} alt="" className="w-10 h-10 rounded object-cover shrink-0" />
                    : <div className="w-10 h-10 rounded bg-[#1a1a1a] flex items-center justify-center shrink-0">
                        <File className="w-5 h-5 text-[#c0392b]" />
                      </div>}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate text-sm">{e.file.name}</p>
                    <p className="text-[#555] text-xs">{fmt(e.file.size)}
                      {e.status === 'uploading' && ` · ${e.progress}%`}
                    </p>
                    {e.error && <p className="text-[#e74c3c] text-xs mt-0.5">{e.error}</p>}
                  </div>
                  {e.status === 'done'      && <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />}
                  {e.status === 'error'     && <AlertCircle className="w-5 h-5 text-[#e74c3c] shrink-0" />}
                  {e.status === 'uploading' && (
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-[#c0392b] border-t-transparent rounded-full shrink-0" />
                  )}
                  {(e.status === 'pending' || e.status === 'error') && (
                    <button onClick={(ev) => { ev.stopPropagation(); setEntries((p) => p.filter((x) => x.id !== e.id)); }}
                      className="p-1 hover:bg-white/10 rounded shrink-0">
                      <X className="w-4 h-4 text-[#555]" />
                    </button>
                  )}
                </div>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
