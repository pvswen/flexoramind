import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { BADGES } from '../data/core/badges';
import { X } from 'lucide-react';

interface BadgeToastEvent {
  badgeId: string;
}

export function BadgeToast() {
  const [queue, setQueue] = useState<BadgeToastEvent[]>([]);
  const [current, setCurrent] = useState<BadgeToastEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const { badgeId } = (e as CustomEvent<BadgeToastEvent>).detail;
      setQueue(prev => [...prev, { badgeId }]);
    };
    window.addEventListener('badge-unlocked', handler);
    return () => window.removeEventListener('badge-unlocked', handler);
  }, []);

  // Dequeue one at a time
  useEffect(() => {
    if (!current && queue.length > 0) {
      setCurrent(queue[0]);
      setQueue(prev => prev.slice(1));
    }
  }, [current, queue]);

  const dismiss = () => setCurrent(null);

  useEffect(() => {
    if (!current) return;
    const t = setTimeout(dismiss, 4000);
    return () => clearTimeout(t);
  }, [current]);

  const badge = current ? BADGES.find(b => b.id === current.badgeId) : null;

  return createPortal(
    <AnimatePresence>
      {badge && (
        <motion.div
          key={badge.id}
          initial={{ opacity: 0, y: -32, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -24, scale: 0.94 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-4 px-5 py-4 rounded-2xl shadow-2xl border border-white/10 backdrop-blur-lg max-w-[340px] w-full"
          style={{ background: 'rgba(10,10,20,0.92)' }}
        >
          {/* Glow */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#2EC4B6]/10 via-transparent to-[#3A86FF]/10 pointer-events-none" />

          {/* Badge SVG */}
          <div className="relative shrink-0 w-14 h-14 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#2EC4B6]/20 to-[#3A86FF]/20 blur-md" />
            <div className="relative w-10 h-10 text-[#2EC4B6]">
              {badge.icon('#2EC4B6')}
            </div>
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0 relative">
            <p className="text-[9px] font-black uppercase tracking-[2.5px] text-[#2EC4B6] mb-0.5">
              Badge Desbloqueado!
            </p>
            <p className="text-sm font-black text-white leading-tight truncate">{badge.name}</p>
            <p className="text-[10px] text-white/50 mt-0.5 leading-normal line-clamp-2">{badge.desc}</p>
          </div>

          {/* Dismiss */}
          <button
            onClick={dismiss}
            className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-colors relative"
          >
            <X size={13} />
          </button>

          {/* Progress bar */}
          <motion.div
            className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] rounded-full"
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: 4, ease: 'linear' }}
          />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/** Helper: dispatch a badge unlock event from anywhere */
export function dispatchBadgeUnlock(badgeId: string) {
  window.dispatchEvent(new CustomEvent('badge-unlocked', { detail: { badgeId } }));
}
