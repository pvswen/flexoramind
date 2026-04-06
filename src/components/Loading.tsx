import { motion } from 'motion/react';
import { createPortal } from 'react-dom';

export function Loading({ isMobile = false }: { isMobile?: boolean }) {
  return createPortal(
    <div
      className={
        isMobile
          ? 'fixed inset-0 flex items-center justify-center bg-cr/95 z-[9999]'
          : 'fixed inset-0 flex items-center justify-center bg-cr/80 backdrop-blur-sm z-[9999]'
      }
    >
      <div className="flex flex-col items-center gap-4 px-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
          className={isMobile ? 'w-10 h-10 rounded-full border-[3px] border-gd border-t-transparent' : 'w-12 h-12 rounded-full border-4 border-gd border-t-transparent'}
        />

        <motion.div
          initial={{ opacity: 0.4 }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="text-[11px] md:text-xs font-bold tracking-[0.14em] uppercase text-gr"
        >
          Carregando
        </motion.div>
      </div>
    </div>,
    document.body,
  );
}
