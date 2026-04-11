'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Lock, Clock, Shield, Check, Upload, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

interface ShareLinkProps {
  file: {
    id: string;
    name: string;
    size: number;
    url: string;
    shareUrl: string;
  };
  tier: 'free' | 'paid';
  onNewUpload: () => void;
}

export default function ShareLink({ file, tier, onNewUpload }: ShareLinkProps) {
  const [copied, setCopied] = useState(false);
  const [password, setPassword] = useState('');
  const [expiration, setExpiration] = useState('7d');
  const [lockdown, setLockdown] = useState(false);
  const [showParticles, setShowParticles] = useState(true);

  const isPaid = tier === 'paid';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(file.shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    window.open(file.url, '_blank');
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Success Particles */}
      {showParticles && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                left: '50%',
                top: '50%',
                background: i % 2 === 0 ? '#22d3ee' : '#fb923c',
              }}
              initial={{ scale: 0, x: 0, y: 0 }}
              animate={{
                scale: [0, 1, 0],
                x: (Math.random() - 0.5) * 400,
                y: (Math.random() - 0.5) * 400,
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 1.5,
                delay: i * 0.02,
              }}
              onAnimationComplete={() => {
                if (i === 29) setShowParticles(false);
              }}
            />
          ))}
        </div>
      )}

      {/* Success Header */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
        className="text-center mb-8"
      >
        <motion.div
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="inline-block mb-4"
        >
          <Sparkles className="w-16 h-16 text-[#22d3ee]" />
        </motion.div>
        <h2 className="text-3xl font-bold text-white mb-2">Upload Complete! 🚀</h2>
        <p className="text-gray-400">Your file is ready to share</p>
      </motion.div>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="p-8 rounded-2xl bg-white/5 border border-[#22d3ee]/30 backdrop-blur-sm"
      >
        {/* File Info */}
        <div className="mb-6 p-4 rounded-lg bg-white/5 border border-[#22d3ee]/20">
          <p className="text-white font-medium text-lg mb-1">{file.name}</p>
          <p className="text-gray-400 text-sm">
            {(file.size / 1024 / 1024).toFixed(2)} MB
          </p>
        </div>

        {/* Share Link */}
        <div className="mb-6">
          <Label className="text-white mb-2 block">Share Link</Label>
          <div className="flex gap-2">
            <Input
              value={file.shareUrl}
              readOnly
              className="flex-1 bg-white/5 border-[#22d3ee]/30 text-white"
            />
            <Button
              onClick={handleCopy}
              className="bg-[#22d3ee] hover:bg-[#22d3ee]/80 text-black font-medium"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Download Button */}
        <Button
          onClick={handleDownload}
          className="w-full mb-6 bg-gradient-to-r from-[#22d3ee] to-[#fb923c] hover:opacity-90 text-black font-medium"
        >
          <Download className="w-4 h-4 mr-2" />
          Download File
        </Button>

        {/* Settings */}
        <div className="space-y-6 pt-6 border-t border-white/10">
          {/* Expiration */}
          <div>
            <Label className="text-white mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#22d3ee]" />
              Expiration
            </Label>
            <Select value={expiration} onValueChange={setExpiration}>
              <SelectTrigger className="bg-white/5 border-[#22d3ee]/30 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1d">1 Day</SelectItem>
                <SelectItem value="7d">7 Days</SelectItem>
                <SelectItem value="30d">30 Days</SelectItem>
                <SelectItem value="never">Never</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Password Protection */}
          <div className="relative">
            <Label className="text-white mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#22d3ee]" />
              Password Protection
              {!isPaid && (
                <span className="ml-auto text-xs px-2 py-1 rounded-full bg-[#fb923c]/20 text-[#fb923c] border border-[#fb923c]/30">
                  Premium
                </span>
              )}
            </Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isPaid ? 'Enter password (optional)' : 'Upgrade to Premium'}
              disabled={!isPaid}
              className={`bg-white/5 border-[#22d3ee]/30 text-white ${!isPaid ? 'opacity-50 cursor-not-allowed' : ''}`}
            />
            {!isPaid && (
              <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] rounded-lg flex items-center justify-center">
                <Lock className="w-6 h-6 text-[#fb923c]" />
              </div>
            )}
          </div>

          {/* Lockdown Mode */}
          <div className="relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#22d3ee]" />
                <Label className="text-white">Lockdown Mode</Label>
                {!isPaid && (
                  <span className="text-xs px-2 py-1 rounded-full bg-[#fb923c]/20 text-[#fb923c] border border-[#fb923c]/30">
                    Premium
                  </span>
                )}
              </div>
              <Switch
                checked={lockdown}
                onCheckedChange={setLockdown}
                disabled={!isPaid}
                className={!isPaid ? 'opacity-50 cursor-not-allowed' : ''}
              />
            </div>
            <p className="text-sm text-gray-400 mt-1">
              Prevent downloads, only allow viewing
            </p>
            {!isPaid && (
              <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] rounded-lg" />
            )}
          </div>
        </div>

        {/* New Upload Button */}
        <Button
          onClick={onNewUpload}
          variant="outline"
          className="w-full mt-6 border-[#22d3ee]/30 text-[#22d3ee] hover:bg-[#22d3ee]/10"
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload Another File
        </Button>
      </motion.div>

      {/* Premium Upsell */}
      {!isPaid && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-6 rounded-xl bg-gradient-to-r from-[#22d3ee]/10 to-[#fb923c]/10 border border-[#fb923c]/30"
        >
          <h3 className="text-xl font-bold text-white mb-2">Unlock Premium Features</h3>
          <ul className="space-y-2 text-gray-300 mb-4">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#22d3ee]" />
              Password & PIN protection
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#22d3ee]" />
              Longer expiration times
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#22d3ee]" />
              Lockdown mode
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#22d3ee]" />
              Higher file size limits
            </li>
          </ul>
          <Button className="w-full bg-gradient-to-r from-[#22d3ee] to-[#fb923c] hover:opacity-90 text-black font-medium">
            Upgrade to Premium
          </Button>
        </motion.div>
      )}
    </div>
  );
}
