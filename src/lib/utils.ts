import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const glassCardClass = cn(
  "glass theme-surface-card relative group overflow-hidden isolate"
);
