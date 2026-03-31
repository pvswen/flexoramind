import React, { useState, useEffect, useRef } from 'react';
import { motion, PanInfo } from 'motion/react';
import { Zap, Flame } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export function XpStreakSwitcher() {
  const { state } = useAppContext();
  const [showXp, setShowXp] = useState(true);
  const xpRef = useRef<HTMLDivElement>(null);
  const streakRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(70);
  const [xpWidth, setXpWidth] = useState(70);

  // Calculate streak
  const streak = (Object.values(state.days) as any[]).filter(d => d.completed).length;

  useEffect(() => {
    if (xpRef.current) setXpWidth(xpRef.current.clientWidth);
    const activeRef = showXp ? xpRef : streakRef;
    if (activeRef.current) {
      setContainerWidth(activeRef.current.clientWidth);
    }
  }, [showXp, state.xp, streak]);

  useEffect(() => {
    const interval = setInterval(() => setShowXp(prev => !prev), 10000);
    return () => clearInterval(interval);
  }, []);

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 20) setShowXp(prev => !prev);
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      animate={{ width: containerWidth }}
      className="overflow-hidden relative h-[19px] cursor-grab active:cursor-grabbing rounded-full"
    >
      <motion.div
        animate={{ x: showXp ? 0 : -xpWidth }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="absolute flex"
      >
        <div ref={xpRef} className="h-[19px] flex items-center justify-center px-2 rounded-full bg-gp dark:bg-gray-800 text-gd dark:text-gray-300 text-[10px] font-semibold whitespace-nowrap w-[108px]">
          <Zap size={10} className="inline" /> <span>{state.xp}</span> XP
        </div>
        <div ref={streakRef} className="h-[19px] flex items-center justify-center px-2 rounded-full bg-cd dark:bg-gray-800 text-dk dark:text-gray-300 text-[10px] font-semibold whitespace-nowrap w-[108px]">
          <Flame size={10} className="inline" /> <span>{streak} </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
