import React from 'react';
import { cn } from '../lib/utils';

interface CardGlowProps {
  className?: string;
}

export const CardGlow: React.FC<CardGlowProps> = React.memo(({ className }) => {
  return (
    <>
      <div 
        className={cn(
          "absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gd/30 to-transparent transform-gpu pointer-events-none",
          className
        )} 
      />
      <div 
        className={cn(
          "absolute right-0 top-0 h-20 w-28 bg-linear-to-bl from-gd/10 via-gm/6 to-transparent opacity-70 blur-2xl transition-opacity duration-500 group-hover:opacity-100 will-change-[opacity] transform-gpu pointer-events-none",
          className
        )} 
      />
    </>
  );
});
