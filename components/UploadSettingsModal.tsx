'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Lock, Shield, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

interface UploadSettings {
  expirationDays: number;
  password?: string;
  lockdown: boolean;
}

interface UploadSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (settings: UploadSettings) => void;
  tier: 'free' | 'paid';
  fileCount: number;
}

export default function UploadSettingsModal({
  isOpen,
  onClose,
  onConfirm,
  tier,
  fileCount,
}: UploadSettingsModalProps) {
  const [expirationDays, setExpirationDays] = useState<number>(7);
  const [password, setPassword] = useState('');
  const [lockdown, setLockdown] = useState(false);

  const isPaid = tier === 'paid';

  const handleConfirm = () => {
    onConfirm({
      expirationDays,
      password: isPaid && password ? password : undefined,
      lockdown: isPaid ? lockdown : false,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md bg-[#0c1838] border border-[#22d3ee]/30 rounded-2xl p-6 shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Upload Settings</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* File Count */}
              <div className="mb-6 p-3 rounded-lg bg-[#22d3ee]/10 border border-[#22d3ee]/30">
                <p className="text-sm text-[#22d3ee]">
                  Ready to upload {fileCount} {fileCount === 1 ? 'file' : 'files'}
                </p>
              </div>

              {/* Settings */}
              <div className="space-y-6">
                {/* Expiration */}
                <div>
                  <Label className="text-white mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#22d3ee]" />
                    Expiration
                  </Label>
                  <Select
                    value={expirationDays.toString()}
                    onValueChange={(value) => setExpirationDays(parseInt(value))}
                  >
                    <SelectTrigger className="bg-white/5 border-[#22d3ee]/30 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Day</SelectItem>
                      <SelectItem value="7">7 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                      {isPaid && <SelectItem value="365">1 Year</SelectItem>}
                      {isPaid && <SelectItem value="0">Never</SelectItem>}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-400 mt-1">
                    Files will be automatically deleted after this period
                  </p>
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

              {/* Actions */}
              <div className="flex gap-3 mt-8">
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirm}
                  className="flex-1 bg-gradient-to-r from-[#22d3ee] to-[#fb923c] hover:opacity-90"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload {fileCount} {fileCount === 1 ? 'File' : 'Files'}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
