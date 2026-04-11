'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface NavigationItemProps {
  isActive?: boolean;
}

export default function DropNavigationItem({ isActive = false }: NavigationItemProps) {
  return (
    <Link href="/drop">
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`
          flex items-center gap-3 px-4 py-3 rounded-lg transition-all
          ${isActive
            ? 'bg-gradient-to-r from-[#22d3ee]/20 to-[#fb923c]/20 border border-[#22d3ee]/50'
            : 'hover:bg-white/5 border border-transparent'
          }
        `}
      >
        {/* BLURR Starry Horse Icon (Blue/Orange) */}
        <div className="relative w-8 h-8">
          <motion.div
            animate={{
              rotate: isActive ? [0, 360] : 0,
            }}
            transition={{
              duration: 20,
              repeat: isActive ? Infinity : 0,
              ease: 'linear',
            }}
          >
            <Sparkles className="w-8 h-8 text-[#22d3ee]" />
          </motion.div>
          <motion.div
            className="absolute inset-0"
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          >
            <Sparkles className="w-8 h-8 text-[#fb923c]" />
          </motion.div>
        </div>

        <div className="flex-1">
          <p className={`font-semibold ${isActive ? 'text-[#22d3ee]' : 'text-white'}`}>
            Drop
          </p>
          <p className="text-xs text-gray-400">Upload n' Go</p>
        </div>

        {isActive && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-2 h-2 rounded-full bg-[#22d3ee]"
          />
        )}
      </motion.div>
    </Link>
  );
}
