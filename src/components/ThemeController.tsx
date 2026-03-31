import { useEffect, useRef, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { THEMES } from '../constants';

// Preload all theme background images on startup to avoid flash
const preloadThemeImages = () => {
  Object.values(THEMES).forEach((theme) => {
    // @ts-ignore
    if (theme.bgImage) {
      const img = new Image();
      // @ts-ignore
      img.src = theme.bgImage;
    }
  });
};

// Run once on module load
preloadThemeImages();

export const ThemeController = () => {
  const { state } = useAppContext();
  const prevPropsRef = useRef<string>('');

  // Memoize the key inputs to avoid re-running expensive logic
  const themeId = state.customization?.themeId || 'default';
  const appMode = state.appMode || 'physical';
  const settingsTheme = state.settings?.theme || 'light';
  const showBg = state.customization?.showThemeBackground !== false;

  // Build a stable key to detect actual changes and skip no-op DOM writes
  const propsKey = `${themeId}|${appMode}|${settingsTheme}|${showBg}`;

  const themeData = useMemo(() => {
    const systemAppearance = (settingsTheme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : settingsTheme) as 'light' | 'dark';

    // @ts-ignore
    const theme = THEMES[themeId] || THEMES.default;
    // @ts-ignore
    const appearance = (theme.appearance || systemAppearance) as 'light' | 'dark';
    const isDefault = themeId === 'default';

    // @ts-ignore
    const modeColors = isDefault
      // @ts-ignore
      ? (theme[appearance]?.[appMode] || THEMES.default.light.physical)
      // @ts-ignore
      : (theme.colors?.[appMode] || THEMES.default.light.physical);

    return { theme, appearance, isDefault, modeColors };
  }, [themeId, appMode, settingsTheme]);

  useEffect(() => {
    // Skip DOM operations if nothing actually changed
    if (prevPropsRef.current === propsKey) return;
    prevPropsRef.current = propsKey;

    const { theme, appearance, isDefault, modeColors } = themeData;
    const root = document.documentElement;

    // Add the transition class BEFORE changes so CSS picks it up
    root.classList.add('theme-switching');

    // Use requestAnimationFrame to batch all DOM writes in one frame,
    // preventing layout thrashing and main-thread blocking.
    requestAnimationFrame(() => {
      // --- Appearance classes ---
      if (appearance === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }

      // @ts-ignore
      const bgImage = theme.bgImage;

      const mapping: Record<string, string> = {
        '--theme-gd': modeColors.primary,
        '--theme-gm': modeColors.secondary,
        '--theme-gl': modeColors.accent,
        '--theme-gp': `${modeColors.primary}10`,
        '--theme-gxp': modeColors.accent,
        '--theme-bg-page': modeColors.bg,
        '--theme-bg-card': modeColors.card,
        '--theme-bg-sidebar': modeColors.bg,
        '--theme-text-main': modeColors.text,
        '--theme-glass-bg': appearance === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.1)',
        '--theme-glass-border': appearance === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.2)',
        '--theme-bg-image': (showBg && bgImage) ? `url("${bgImage}")` : 'none',
      };

      if (!isDefault) {
        Object.entries(mapping).forEach(([key, value]) => root.style.setProperty(key, value));
      } else {
        Object.keys(mapping).forEach(key => root.style.removeProperty(key));
      }

      // Theme-specific style attributes
      if (themeId === 'frutiger-aero') {
        root.setAttribute('data-theme-style', 'glossy');
        root.style.setProperty('--glass-blur', '25px');
        root.style.setProperty('--glass-opacity', '0.7');
      } else if (themeId === 'y2k') {
        root.setAttribute('data-theme-style', 'cyber');
        root.style.setProperty('--glass-blur', '5px');
        root.style.setProperty('--glass-opacity', '0.4');
      } else {
        root.removeAttribute('data-theme-style');
        root.style.setProperty('--glass-blur', '15px');
        root.style.setProperty('--glass-opacity', '0.1');
      }

      root.setAttribute('data-theme-id', themeId);
      root.setAttribute('data-app-mode', appMode);
      root.setAttribute('data-theme-appearance', themeData.appearance);

      // Remove the transitioning class after the animation completes
      const timer = setTimeout(() => {
        root.classList.remove('theme-switching');
      }, 400);

      // Cleanup in case component unmounts mid-transition
      return () => clearTimeout(timer);
    });

  }, [propsKey, themeData]);

  return null;
};



