import { motion } from 'motion/react';
import { createPortal } from 'react-dom';

export function Loading() {
  return createPortal(
    <div className="fixed inset-0 flex items-center justify-center bg-cr/80 backdrop-blur-sm z-[9999]">
      <motion.div
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: "linear",
        }}
        className="w-12 h-12 rounded-full border-4 border-gd border-t-transparent"
      />
    </div>,
    document.body
  );
}
