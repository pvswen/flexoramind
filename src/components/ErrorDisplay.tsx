import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';

interface ErrorDisplayProps {
  error: string | null;
  onClear: () => void;
}

export function ErrorDisplay({ error, onClear }: ErrorDisplayProps) {
  const isAccessIssue = !!error && /sincroniza|sessão|sessao|acesso|permiss/i.test(error);

  return (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md px-4"
        >
          <div className={isAccessIssue
            ? 'bg-amber-50 dark:bg-amber-900/30 backdrop-blur-xl border border-amber-200 dark:border-amber-800/50 p-4 rounded-2xl shadow-2xl flex items-start gap-3'
            : 'bg-red-50 dark:bg-red-900/30 backdrop-blur-xl border border-red-200 dark:border-red-800/50 p-4 rounded-2xl shadow-2xl flex items-start gap-3'}>
            <div className={isAccessIssue
              ? 'bg-amber-100 dark:bg-amber-800/50 p-2 rounded-xl text-amber-600 dark:text-amber-400 shrink-0'
              : 'bg-red-100 dark:bg-red-800/50 p-2 rounded-xl text-red-600 dark:text-red-400 shrink-0'}>
              <AlertCircle size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className={isAccessIssue ? 'text-sm font-bold text-amber-800 dark:text-amber-200' : 'text-sm font-bold text-red-800 dark:text-red-200'}>
                {isAccessIssue ? 'Problema de sincronização' : 'Ops! Algo deu errado'}
              </h3>
              <p className={isAccessIssue ? 'text-xs text-amber-700 dark:text-amber-300 mt-1 line-clamp-3' : 'text-xs text-red-700 dark:text-red-300 mt-1 line-clamp-2'}>{error}</p>
            </div>
            <button
              onClick={onClear}
              aria-label="Fechar mensagem"
              className={isAccessIssue
                ? 'p-1 hover:bg-amber-100 dark:hover:bg-amber-800/50 rounded-lg text-amber-400 dark:text-amber-500 transition-colors'
                : 'p-1 hover:bg-red-100 dark:hover:bg-red-800/50 rounded-lg text-red-400 dark:text-red-500 transition-colors'}
            >
              <X size={18} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
