'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadToR2 } from '@/lib/r2-upload';
import UploadSettingsModal from './UploadSettingsModal';

interface UploadZoneProps {
  onUploadComplete: (file: any) => void;
  maxFileSize: number;
  tier: 'free' | 'paid';
  userId?: string;
}

interface FileWithProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  preview?: string;
  id: string;
}

interface UploadSettings {
  expirationDays: number;
  password?: string;
  lockdown: boolean;
}

export default function UploadZone({ onUploadComplete, maxFileSize, tier, userId }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<FileWithProgress[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateFile = (file: File): string | null => {
    const maxBytes = maxFileSize * 1024 * 1024;
    if (file.size > maxBytes) {
      return `File exceeds ${maxFileSize}MB limit`;
    }
    return null;
  };

  const generatePreview = async (file: File): Promise<string | undefined> => {
    if (file.type.startsWith('image/')) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      });
    }
    return undefined;
  };

  const prepareFiles = async (fileList: FileList) => {
    const validFiles: File[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const error = validateFile(file);
      
      if (!error) {
        validFiles.push(file);
      } else {
        // Show error for invalid files
        const preview = await generatePreview(file);
        setFiles(prev => [...prev, {
          file,
          progress: 0,
          status: 'error',
          error,
          preview,
          id: `${Date.now()}-${i}`,
        }]);
      }
    }

    if (validFiles.length > 0) {
      setPendingFiles(validFiles);
      setShowSettingsModal(true);
    }
  };

  const uploadFilesWithSettings = async (settings: UploadSettings) => {
    setShowSettingsModal(false);

    const newFiles: FileWithProgress[] = [];

    for (let i = 0; i < pendingFiles.length; i++) {
      const file = pendingFiles[i];
      const preview = await generatePreview(file);

      newFiles.push({
        file,
        progress: 0,
        status: 'pending',
        preview,
        id: `${Date.now()}-${i}`,
      });
    }

    setFiles(prev => [...prev, ...newFiles]);
    setPendingFiles([]);

    // Start uploading files
    newFiles.forEach((fileWithProgress) => {
      uploadFile(fileWithProgress, settings);
    });
  };

  const uploadFile = async (fileWithProgress: FileWithProgress, settings: UploadSettings) => {
    const { file, id } = fileWithProgress;

    setFiles(prev =>
      prev.map(f => (f.id === id ? { ...f, status: 'uploading' as const } : f))
    );

    try {
      const result = await uploadToR2({
        file,
        userId,
        tier,
        expirationDays: settings.expirationDays,
        onProgress: (progress) => {
          setFiles(prev =>
            prev.map(f => (f.id === id ? { ...f, progress } : f))
          );
        },
      });

      setFiles(prev =>
        prev.map(f => (f.id === id ? { ...f, status: 'success' as const, progress: 100 } : f))
      );

      // Trigger success animation and callback
      setTimeout(() => {
        onUploadComplete(result);
      }, 500);

    } catch (error) {
      setFiles(prev =>
        prev.map(f =>
          f.id === id
            ? { ...f, status: 'error' as const, error: error instanceof Error ? error.message : 'Upload failed' }
            : f
        )
      );
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      prepareFiles(droppedFiles);
    }
  }, [maxFileSize]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      prepareFiles(selectedFiles);
    }
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <>
      <div className="max-w-4xl mx-auto">
        {/* Drop Zone */}
        <motion.div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            relative cursor-pointer rounded-2xl p-12 transition-all duration-300
            ${isDragging
              ? 'bg-gradient-to-br from-[#22d3ee]/20 to-[#fb923c]/20 border-[#fb923c] scale-105'
              : 'bg-white/5 border-[#22d3ee]/30 hover:border-[#22d3ee]/60'
            }
            border-2 border-dashed backdrop-blur-sm
          `}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {/* Glow Effect */}
          <motion.div
            className="absolute inset-0 rounded-2xl opacity-0"
            animate={{
              opacity: isDragging ? [0.3, 0.6, 0.3] : 0,
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{
              background: 'radial-gradient(circle at center, #22d3ee 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 text-center">
            <motion.div
              animate={{
                y: isDragging ? -10 : 0,
                rotate: isDragging ? [0, -5, 5, 0] : 0,
              }}
              transition={{ duration: 0.3 }}
              className="inline-block"
            >
              <Upload className={`w-16 h-16 mx-auto mb-4 ${isDragging ? 'text-[#fb923c]' : 'text-[#22d3ee]'}`} />
            </motion.div>

            <h3 className="text-2xl font-bold text-white mb-2">
              {isDragging ? 'Drop it like it\'s hot! 🔥' : 'Drag & Drop Files'}
            </h3>
            <p className="text-gray-400 mb-4">
              or click to browse
            </p>
            <p className="text-sm text-gray-500">
              Up to {maxFileSize}MB per file • Multiple files supported
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
        </motion.div>

        {/* File List */}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 space-y-3"
            >
              {files.map((fileWithProgress) => (
                <motion.div
                  key={fileWithProgress.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="relative p-4 rounded-lg bg-white/5 border border-[#22d3ee]/20 backdrop-blur-sm overflow-hidden"
                >
                  {/* Progress Background */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-[#22d3ee]/20 to-[#fb923c]/20"
                    initial={{ width: 0 }}
                    animate={{ width: `${fileWithProgress.progress}%` }}
                    transition={{ duration: 0.3 }}
                  />

                  <div className="relative z-10 flex items-center gap-4">
                    {/* Preview or Icon */}
                    <div className="flex-shrink-0">
                      {fileWithProgress.preview ? (
                        <img
                          src={fileWithProgress.preview}
                          alt={fileWithProgress.file.name}
                          className="w-12 h-12 rounded object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded bg-[#22d3ee]/10 flex items-center justify-center">
                          <File className="w-6 h-6 text-[#22d3ee]" />
                        </div>
                      )}
                    </div>

                    {/* File Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">
                        {fileWithProgress.file.name}
                      </p>
                      <p className="text-sm text-gray-400">
                        {(fileWithProgress.file.size / 1024 / 1024).toFixed(2)} MB
                        {fileWithProgress.status === 'uploading' && ` • ${fileWithProgress.progress}%`}
                      </p>
                      {fileWithProgress.error && (
                        <p className="text-sm text-red-400 mt-1">{fileWithProgress.error}</p>
                      )}
                    </div>

                    {/* Status Icon */}
                    <div className="flex-shrink-0">
                      {fileWithProgress.status === 'success' && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 200 }}
                        >
                          <CheckCircle className="w-6 h-6 text-green-400" />
                        </motion.div>
                      )}
                      {fileWithProgress.status === 'error' && (
                        <AlertCircle className="w-6 h-6 text-red-400" />
                      )}
                      {fileWithProgress.status === 'uploading' && (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-6 h-6 border-2 border-[#22d3ee] border-t-transparent rounded-full"
                        />
                      )}
                      {(fileWithProgress.status === 'pending' || fileWithProgress.status === 'error') && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(fileWithProgress.id);
                          }}
                          className="p-1 hover:bg-white/10 rounded transition-colors"
                        >
                          <X className="w-5 h-5 text-gray-400" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Settings Modal */}
      <UploadSettingsModal
        isOpen={showSettingsModal}
        onClose={() => {
          setShowSettingsModal(false);
          setPendingFiles([]);
        }}
        onConfirm={uploadFilesWithSettings}
        tier={tier}
        fileCount={pendingFiles.length}
      />
    </>
  );
}
