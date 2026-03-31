import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const glassCardClass = cn(
  "backdrop-blur-md border transition-colors duration-500 will-change-[border-color] rounded-3xl shadow-xl overflow-hidden relative group",
  "bg-gradient-to-br from-white/40 to-gd/5 dark:from-white/5 dark:to-gd/5 border-white/20 dark:border-white/10 hover:border-gd/30"
);
