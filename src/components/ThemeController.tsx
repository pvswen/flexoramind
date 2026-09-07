import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { useAppContext } from '../context/AppContext';
import { useBilling } from '../billing/BillingContext';
import { materialStyles, resolveAppearance, tokenStyles } from '../theme/appearance';
import { cleanupRetiredThemeBackgrounds } from '../services/themeBackgroundCleanup';

function subscribeSystem(change: () => void) {
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
}
export function useSystemDark() {
  return useSyncExternalStore(subscribeSystem, () => window.matchMedia('(prefers-color-scheme: dark)').matches, () => false);
}
export function ThemeController() {
  const { state, user, syncStatus } = useAppContext();
  const { entitlements } = useBilling();
  const systemDark = useSystemDark();
  useEffect(() => {
    if (user && syncStatus === 'saved') void cleanupRetiredThemeBackgrounds(user.uid);
  }, [user?.uid, syncStatus, state.customization?.customThemes]);
  // Public entry screens must not inherit another account's private background.
  const appearance = resolveAppearance(user ? state.settings : { theme: 'system' }, user ? state.customization || {} : {}, systemDark, !!user && entitlements.premiumThemes);
  const { tokens, mode, id, backgroundUrl } = appearance;
  const variables = JSON.stringify({
    ...tokenStyles(tokens),
    ...materialStyles(user ? state.customization?.glassBlur : 'soft'),
    '--theme-gd': tokens.primary, '--theme-gm': tokens.secondary, '--theme-gl': tokens.accent,
    '--theme-gp': tokens.primary + '12', '--theme-gxp': tokens.primary,
    '--theme-bg-page': tokens.background, '--theme-bg-card': tokens.surface,
    '--theme-bg-sidebar': tokens.surface, '--theme-text-main': tokens.textPrimary,
    '--theme-glass-bg': tokens.surface, '--theme-glass-border': tokens.borderSubtle,
    '--color-sb': tokens.surface, '--color-phys': tokens.secondary,
    '--glass-blur': 'var(--ui-glass-blur)', '--glass-chrome-blur': 'var(--ui-glass-blur)',
    '--glass-opacity': '1', '--glass-card-shadow': 'var(--ui-shadow)', '--glass-chrome-shadow': 'var(--ui-shadow)',
    '--card-radius': '16px', '--bg-opacity': String(Math.min(.3, Math.max(0, state.customization?.bgOpacity ?? .18))),
  });
  useLayoutEffect(() => {
    const root = document.documentElement;
    const mapping = JSON.parse(variables) as Record<string, string>;
    for (const [key, value] of Object.entries(mapping)) root.style.setProperty(key, value);
    root.style.colorScheme = mode;
    root.classList.toggle('dark', mode === 'dark');
    root.classList.toggle('light', mode === 'light');
    root.dataset.uiVersion = '2';
    root.dataset.themeId = id === 'default' ? 'default' : 'themed';
    root.dataset.themeName = id;
    root.dataset.themeAppearance = mode;
    // URL is validated by the resolver and quoted rather than interpolated as CSS.
    root.style.setProperty('--theme-bg-image', backgroundUrl ? `url(${JSON.stringify(backgroundUrl)})` : 'none');
    root.classList.toggle('has-bg-image', !!backgroundUrl);
    root.classList.remove('theme-switching', 'bg-image-transitioning');
    root.style.removeProperty('--theme-bg-image-prev');
    document.getElementById('theme-vars')?.remove();
  }, [variables, id, mode, backgroundUrl]);
  return null;
}

