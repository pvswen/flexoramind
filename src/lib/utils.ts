import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const glassCardClass = cn(
  "glass theme-surface-card relative group overflow-hidden isolate"
);

export const appAccentLineClass = "hidden";

export const appSectionLabelClass = "ui-section-heading flex items-center gap-2";

export const appHeroEyebrowClass = "ui-eyebrow inline-flex items-center gap-2";

export const appIconContainerClass = "w-12 h-12 rounded-2xl bg-gd/10 text-gd flex items-center justify-center shrink-0";

export const appPrimaryButtonClass = "ui-button ui-button--primary";

export const appSubtlePanelClass = "rounded-xl border border-black/5 bg-black/3 dark:border-white/8 dark:bg-white/3";

export const appInteractiveCardClass = cn(
  glassCardClass,
  "relative overflow-hidden transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:shadow-lg"
);
