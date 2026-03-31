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
          "absolute -right-4 -top-4 w-16 h-16 bg-gd/10 rounded-full blur-2xl transform-gpu pointer-events-none",
          className
        )} 
      />
      <div 
        className={cn(
          "absolute -right-4 -top-4 w-16 h-16 bg-gd/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 will-change-[opacity] transform-gpu pointer-events-none",
          className
        )} 
      />
    </>
  );
});
