'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Sparkles, Zap } from 'lucide-react';
import UploadZone from './components/UploadZone';
import ShareLink from './components/ShareLink';
import { useAuth } from '@/hooks/useAuth';
import { useTier } from '@/hooks/useTier';

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  url: string;
  shareUrl: string;
  expiresAt?: string;
}

export default function Drop() {
  const { user } = useAuth();
  const { tier, limits } = useTier();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [showShareLink, setShowShareLink] = useState(false);
  const [currentFile, setCurrentFile] = useState<UploadedFile | null>(null);

  const handleUploadComplete = (file: UploadedFile) => {
    setUploadedFiles(prev => [...prev, file]);
    setCurrentFile(file);
    setShowShareLink(true);
  };

  const handleNewUpload = () => {
    setShowShareLink(false);
    setCurrentFile(null);
  };

  return (
    <div className="min-h-screen bg-[#020617] relative overflow-hidden">
      {/* Cosmic Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#020617] via-[#0c1838] to-[#020617]" />
      
      {/* Animated Stars */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(50)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.2, 1, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <motion.div
              animate={{
                rotate: [0, 360],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <Sparkles className="w-8 h-8 text-[#22d3ee]" />
            </motion.div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-[#22d3ee] via-[#fb923c] to-[#22d3ee] bg-clip-text text-transparent">
              Blurr Drop
            </h1>
            <Zap className="w-8 h-8 text-[#fb923c]" />
          </div>
          <p className="text-gray-400 text-lg">
            Upload n' Go — Share files at cosmic speed
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#22d3ee]/10 border border-[#22d3ee]/30">
            <span className="text-sm text-[#22d3ee] font-medium">
              {tier === 'free' ? 'Free Tier' : 'Premium'} — Up to {limits.maxFileSize}MB per file
            </span>
          </div>
        </motion.div>

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {!showShareLink ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <UploadZone
                onUploadComplete={handleUploadComplete}
                maxFileSize={limits.maxFileSize}
                tier={tier}
                userId={user?.id}
              />
            </motion.div>
          ) : (
            <motion.div
              key="share"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <ShareLink
                file={currentFile!}
                tier={tier}
                onNewUpload={handleNewUpload}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recent Uploads */}
        {uploadedFiles.length > 0 && !showShareLink && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Recent Uploads</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {uploadedFiles.slice(-6).reverse().map((file) => (
                <motion.div
                  key={file.id}
                  whileHover={{ scale: 1.02 }}
                  className="p-4 rounded-lg bg-white/5 border border-[#22d3ee]/20 backdrop-blur-sm"
                >
                  <p className="text-white font-medium truncate">{file.name}</p>
                  <p className="text-gray-400 text-sm mt-1">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
