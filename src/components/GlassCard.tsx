import React, { forwardRef } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';

interface GlassCardProps extends HTMLMotionProps<"div"> {
  className?: string;
  children: React.ReactNode;
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(({ className, children, ...props }, ref) => {
  return (
    <motion.div
      ref={ref}
      className={cn(glassCardClass, className)}
      style={{ willChange: "transform, opacity", ...props.style }}
      {...props}
    >
      {children}
    </motion.div>
  );
});

GlassCard.displayName = "GlassCard";

interface StaticGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  children: React.ReactNode;
}

export const StaticGlassCard = forwardRef<HTMLDivElement, StaticGlassCardProps>(({ className, children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(glassCardClass, className)}
      style={{ willChange: "transform, opacity", ...props.style }}
      {...props}
    >
      {children}
    </div>
  );
});

StaticGlassCard.displayName = "StaticGlassCard";
