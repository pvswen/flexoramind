import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const glassCardClass = cn(
  "glass theme-surface-card relative group overflow-hidden isolate"
);

export const appAccentLineClass = "absolute left-0 right-0 top-0 h-0.5 bg-linear-to-r from-gd to-gm opacity-60 pointer-events-none";

export const appSectionLabelClass = "text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2 text-gd";

export const appHeroEyebrowClass = "inline-flex items-center gap-2 rounded-full border border-gd/20 bg-gd/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-gd";

export const appIconBadgeClass = "w-12 h-12 rounded-2xl bg-gd/10 text-gd flex items-center justify-center shrink-0";

export const appPrimaryButtonClass = "inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-5 py-3 text-sm font-black text-white shadow-lg shadow-gd/25 transition-[opacity,transform,box-shadow] duration-300 hover:opacity-90 active:scale-[0.98]";

export const appSubtlePanelClass = "rounded-xl border border-black/5 bg-black/3 dark:border-white/8 dark:bg-white/3";

export const appInteractiveCardClass = cn(
  glassCardClass,
  "relative overflow-hidden transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:shadow-lg"
);
