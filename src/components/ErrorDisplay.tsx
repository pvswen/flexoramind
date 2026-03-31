import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';

interface ErrorDisplayProps {
  error: string | null;
  onClear: () => void;
}

export function ErrorDisplay({ error, onClear }: ErrorDisplayProps) {
  return (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md px-4"
        >
          <div className="bg-red-50 dark:bg-red-900/30 backdrop-blur-xl border border-red-200 dark:border-red-800/50 p-4 rounded-2xl shadow-2xl flex items-start gap-3">
            <div className="bg-red-100 dark:bg-red-800/50 p-2 rounded-xl text-red-600 dark:text-red-400 shrink-0">
              <AlertCircle size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-red-800 dark:text-red-200">Ops! Algo deu errado</h3>
              <p className="text-xs text-red-700 dark:text-red-300 mt-1 line-clamp-2">{error}</p>
            </div>
            <button
              onClick={onClear}
              className="p-1 hover:bg-red-100 dark:hover:bg-red-800/50 rounded-lg text-red-400 dark:text-red-500 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
