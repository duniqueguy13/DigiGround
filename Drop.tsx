'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Layers, Library } from 'lucide-react';
import UploadZone from './components/UploadZone';
import ShareLink  from './components/ShareLink';

export interface UploadedFile {
  id:        string;
  code:      string;
  name:      string;
  size:      number;
  mime:      string;
  url:       string;
  shareUrl:  string;
  expiresAt?: string;
}

type View = 'upload' | 'share';

export default function Drop() {
  const [view, setView]            = useState<View>('upload');
  const [currentFile, setFile]     = useState<UploadedFile | null>(null);

  const handleDone = (file: UploadedFile) => { setFile(file); setView('share'); };
  const handleNew  = () => { setView('upload'); setFile(null); };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Subtle red glow top */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-[#c0392b] opacity-5 blur-[120px]" />

      {/* Topbar */}
      <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur border-b border-[#1f1f1f] px-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3 h-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpg" alt="DigiGround" className="h-7 object-contain" />
          <span className="ml-auto text-xs text-[#444] hidden sm:flex gap-3">
            <span className="border border-[#c0392b]/40 text-[#c0392b] px-2 py-0.5 rounded-full">/lib/…</span>
            <span className="border border-[#2a2a2a] px-2 py-0.5 rounded-full">/b/…</span>
            <span className="border border-[#2a2a2a] px-2 py-0.5 rounded-full">/f/…</span>
          </span>
        </div>
      </nav>

      {/* Body */}
      <div className="max-w-3xl mx-auto px-4 py-10">
        <AnimatePresence mode="wait">
          {view === 'upload' ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              {/* Hero */}
              <div className="text-center mb-10">
                <h1 className="text-4xl font-black tracking-tight mb-3">
                  Upload. Bundle. <span className="text-[#c0392b]">Share.</span>
                </h1>
                <p className="text-[#666] text-sm">
                  One link for a file, a bundle, or a whole library — backed by bunny.net CDN.
                </p>
              </div>

              {/* Tabs row */}
              <div className="flex gap-2 mb-6">
                {[
                  { icon: Upload,  label: 'Upload',   desc: 'Single / multi file' },
                  { icon: Layers,  label: 'Bundle',   desc: 'Group into DigiBundle' },
                  { icon: Library, label: 'Library',  desc: 'Never-ending collection' },
                ].map((t) => (
                  <div key={t.label} className="flex-1 rounded-xl border border-[#1f1f1f] bg-[#0d0d0d] p-3 text-center text-xs text-[#555]">
                    <t.icon className="w-4 h-4 mx-auto mb-1 text-[#c0392b]" />
                    <div className="font-semibold text-[#999]">{t.label}</div>
                    <div>{t.desc}</div>
                  </div>
                ))}
              </div>

              <UploadZone onUploadComplete={handleDone} />
            </motion.div>
          ) : (
            <motion.div
              key="share"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              {currentFile && <ShareLink file={currentFile} onNewUpload={handleNew} />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
