'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Lock, Clock, Shield, Check, Upload, Sparkles } from 'lucide-react';
import { Button }   from '@/components/ui/button';
import { Input }    from '@/components/ui/input';
import { Label }    from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch }   from '@/components/ui/switch';
import type { UploadedFile } from '@/Drop';

function fmt(n: number) {
  const u = ['B','KB','MB','GB']; let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(1)} ${u[i]}`;
}

export default function ShareLink({ file, onNewUpload }: { file: UploadedFile; onNewUpload: () => void }) {
  const [copied,     setCopied]     = useState(false);
  const [expiration, setExpiration] = useState('30d');
  const [lockdown,   setLockdown]   = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(file.shareUrl);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Celebration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div key={i}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{ left: '50%', top: '50%', background: i % 2 ? '#c0392b' : '#e74c3c' }}
            initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
            animate={{ scale: [0,1,0], x: (Math.random()-.5)*500, y: (Math.random()-.5)*400, opacity: [1,1,0] }}
            transition={{ duration: 1.4, delay: i * 0.03 }}
          />
        ))}
      </div>

      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 180 }}
        className="text-center mb-8">
        <Sparkles className="w-14 h-14 mx-auto mb-3 text-[#c0392b]" />
        <h2 className="text-3xl font-black text-white">Uploaded!</h2>
        <p className="text-[#666] text-sm mt-1">{file.name} · {fmt(file.size)}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-[#1f1f1f] bg-[#0d0d0d] p-6 space-y-6">

        {/* Share link */}
        <div>
          <Label className="mb-2 block text-[#999]">Share link</Label>
          <div className="flex gap-2">
            <Input value={file.shareUrl} readOnly className="flex-1 font-mono text-xs" />
            <Button onClick={copy} className="shrink-0">
              {copied ? <><Check className="w-4 h-4 mr-1" /> Copied</> : <><Copy className="w-4 h-4 mr-1" /> Copy</>}
            </Button>
          </div>
        </div>

        {/* Download */}
        <a href={file.url} download={file.name} target="_blank" rel="noreferrer"
          className="flex items-center justify-center gap-2 w-full rounded-md h-9 bg-[#c0392b] hover:bg-[#e74c3c] text-white text-sm font-semibold transition-colors">
          <Download className="w-4 h-4" />
          Download file
        </a>

        {/* Settings */}
        <div className="border-t border-[#1f1f1f] pt-5 space-y-5">
          {/* Expiry */}
          <div>
            <Label className="mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#c0392b]" /> Expiration
            </Label>
            <Select value={expiration} onValueChange={setExpiration}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1d">1 day</SelectItem>
                <SelectItem value="7d">7 days</SelectItem>
                <SelectItem value="30d">30 days</SelectItem>
                <SelectItem value="never">Never</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Lockdown */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#c0392b]" />
              <div>
                <Label>Lockdown mode</Label>
                <p className="text-xs text-[#555] mt-0.5">View only — no downloads</p>
              </div>
            </div>
            <Switch checked={lockdown} onCheckedChange={setLockdown} />
          </div>

          {/* Password note */}
          <div className="flex items-center gap-2 rounded-lg border border-[#c0392b]/20 bg-[#c0392b]/5 p-3 text-xs text-[#c0392b]">
            <Lock className="w-4 h-4 shrink-0" />
            Password protection — coming soon
          </div>
        </div>

        {/* New upload */}
        <Button variant="outline" onClick={onNewUpload} className="w-full">
          <Upload className="w-4 h-4 mr-2" /> Upload another file
        </Button>
      </motion.div>
    </div>
  );
}
