import { useEffect, useRef, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { THEMES } from '../constants';

// Background images are lazy-loaded by browser to optimize for weak connections.

export const ThemeController = () => {
  const { state } = useAppContext();
  const prevPropsRef = useRef<string>('');
  const prevBgRef = useRef<string>('none');

  // Memoize the key inputs to avoid re-running expensive logic
  const themeId = state.customization?.themeId || 'default';
  const appMode = state.appMode || 'physical';
  const settingsTheme = state.settings?.theme || 'light';
  const showBg = state.customization?.showThemeBackground !== false;
  const themeMode = state.customization?.themeModes?.[themeId] || '';

  // Build a stable key to detect actual changes and skip no-op DOM writes
  const propsKey = `${themeId}|${appMode}|${settingsTheme}|${showBg}|${themeMode}`;

  const themeData = useMemo(() => {
    const systemAppearance = (settingsTheme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : settingsTheme) as 'light' | 'dark';

    // @ts-ignore
    const theme = THEMES[themeId] || THEMES.default;
    const appearance = (themeMode || systemAppearance) as 'light' | 'dark';
    const isDefault = themeId === 'default';

    // @ts-ignore
    const modeColors = theme[appearance]?.[appMode] || THEMES.default.light.physical;

    // Resolve the correct background image for this appearance
    // @ts-ignore
    const bgImageFallback = theme.bgImage || '';
    // @ts-ignore
    const bgImage = appearance === 'dark'
      ? ((theme as any).bgImageDark || bgImageFallback)
      : ((theme as any).bgImageLight || bgImageFallback);

    return { theme, appearance, isDefault, modeColors, bgImage };
  }, [themeId, appMode, settingsTheme, themeMode]);

  useEffect(() => {
    // Skip DOM operations if nothing actually changed
    if (prevPropsRef.current === propsKey) return;
    prevPropsRef.current = propsKey;

    const { theme, appearance, isDefault, modeColors, bgImage } = themeData;
    const root = document.documentElement;

    // --- Dynamic Image Preloading / Prefetching for weak connections ---
    // Start downloading the large image via the browser's preload mechanics
    // BEFORE applying CSS, to start the network request as early as possible.
    if (showBg && bgImage) {
      const img = new Image();
      img.src = bgImage;
    }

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

      if (appMode === 'mental') {
        root.classList.add('theme-mental');
        root.classList.remove('theme-physical');
      } else {
        root.classList.add('theme-physical');
        root.classList.remove('theme-mental');
      }

      if (showBg && bgImage) {
        root.classList.add('has-bg-image');
      } else {
        root.classList.remove('has-bg-image');
      }

      const bgValue = (showBg && bgImage) ? `url("${bgImage}")` : 'none';

      // Cross-fade: set outgoing image as "prev", incoming as new
      const prevBg = prevBgRef.current;
      if (prevBg !== bgValue) {
        // Set the previous image on the pseudo-layer for cross-fade out
        root.style.setProperty('--theme-bg-image-prev', prevBg);
        root.style.setProperty('--theme-bg-image', bgValue);
        // Trigger animation by toggling a class
        root.classList.remove('bg-image-transitioning');
        void root.offsetHeight; // force reflow to restart animation
        root.classList.add('bg-image-transitioning');
        prevBgRef.current = bgValue;

        // Clean up the transition class after animation completes
        const bgTimer = setTimeout(() => {
          root.classList.remove('bg-image-transitioning');
          root.style.removeProperty('--theme-bg-image-prev');
        }, 450);
        // Store timer id for cleanup — we don't have access to return here
        // so we use a data attribute as a simple flag
        (root as any).__bgTimer = bgTimer;
      }

      const mapping: Record<string, string> = {
        '--theme-gd': modeColors.primary,
        '--theme-gm': modeColors.secondary,
        '--theme-gl': modeColors.accent,
        '--theme-gp': `${modeColors.primary}18`,
        '--theme-gxp': modeColors.accent,
        '--theme-bg-page': modeColors.bg,
        '--theme-bg-card': modeColors.card,
        '--theme-bg-sidebar': modeColors.bg,
        '--theme-text-main': modeColors.text,
        '--theme-glass-bg': appearance === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.1)',
        '--theme-glass-border': appearance === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.2)',
      };

      if (!isDefault) {
        Object.entries(mapping).forEach(([key, value]) => root.style.setProperty(key, value));
      } else {
        Object.keys(mapping).forEach(key => root.style.removeProperty(key));
      }

      // Theme-specific style attributes
      if (themeId === 'frutiger-aero') {
        root.setAttribute('data-theme-style', 'aero');
        root.style.setProperty('--glass-blur', '20px');
        root.style.setProperty('--glass-opacity', '0.65');
        root.style.setProperty('--card-radius', '24px');
      } else if (themeId === 'y2k') {
        root.setAttribute('data-theme-style', 'cyber');
        root.style.setProperty('--glass-blur', '4px');
        root.style.setProperty('--glass-opacity', '0.35');
        root.style.setProperty('--card-radius', '0px');
      } else if (themeId === 'moderno') {
        root.setAttribute('data-theme-style', 'editorial');
        root.style.setProperty('--glass-blur', '8px');
        root.style.setProperty('--glass-opacity', '0.5');
        root.style.setProperty('--card-radius', '12px');
      } else if (themeId === 'minimalist') {
        root.setAttribute('data-theme-style', 'brutalist');
        root.style.setProperty('--glass-blur', '0px');
        root.style.setProperty('--glass-opacity', '1');
        root.style.setProperty('--card-radius', '0px');
      } else if (themeId === 'forest') {
        root.setAttribute('data-theme-style', 'organic');
        root.style.setProperty('--glass-blur', '12px');
        root.style.setProperty('--glass-opacity', '0.55');
        root.style.setProperty('--card-radius', '20px');
      } else if (themeId === 'dreamcore') {
        root.setAttribute('data-theme-style', 'liminal');
        root.style.setProperty('--glass-blur', '30px');
        root.style.setProperty('--glass-opacity', '0.5');
        root.style.setProperty('--card-radius', '32px');
      } else if (themeId === 'gotico') {
        root.setAttribute('data-theme-style', 'gothic');
        root.style.setProperty('--glass-blur', '10px');
        root.style.setProperty('--glass-opacity', '0.7');
        root.style.setProperty('--card-radius', '8px');
      } else if (themeId === 'cartoon') {
        root.setAttribute('data-theme-style', 'cartoon');
        root.style.setProperty('--glass-blur', '0px');
        root.style.setProperty('--glass-opacity', '1');
        root.style.setProperty('--card-radius', '16px');
      } else if (themeId === 'retro') {
        root.setAttribute('data-theme-style', 'retro-80s');
        root.style.setProperty('--glass-blur', '6px');
        root.style.setProperty('--glass-opacity', '0.8');
        root.style.setProperty('--card-radius', '0px');
      } else if (themeId === 'cyber-samurai') {
        root.setAttribute('data-theme-style', 'bushido');
        root.style.setProperty('--glass-blur', '8px');
        root.style.setProperty('--glass-opacity', '0.6');
        root.style.setProperty('--card-radius', '0px');
      } else if (themeId === 'solarpunk') {
        root.setAttribute('data-theme-style', 'eco');
        root.style.setProperty('--glass-blur', '12px');
        root.style.setProperty('--glass-opacity', '0.5');
        root.style.setProperty('--card-radius', '20px');
      } else if (themeId === 'deep-sea') {
        root.setAttribute('data-theme-style', 'abyssal');
        root.style.setProperty('--glass-blur', '24px');
        root.style.setProperty('--glass-opacity', '0.4');
        root.style.setProperty('--card-radius', '28px');
      } else {
        root.removeAttribute('data-theme-style');
        root.style.setProperty('--glass-blur', '16px');
        root.style.setProperty('--glass-opacity', '0.1');
        root.style.setProperty('--card-radius', '18px');
      }

      root.setAttribute('data-theme-id', themeId);
      root.setAttribute('data-app-mode', appMode);
      root.setAttribute('data-theme-appearance', appearance);

      // Remove the transitioning class after the animation completes
      const timer = setTimeout(() => {
        root.classList.remove('theme-switching');
      }, 200);

      // Cleanup in case component unmounts mid-transition
      return () => clearTimeout(timer);
    });

  }, [propsKey, themeData]);

  return null;
};
