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

  const settingsTheme = state.settings?.theme || 'light';
  const showBg = state.customization?.showThemeBackground !== false;
  const themeMode = state.customization?.themeModes?.[themeId] || '';
  const bgOpacity = state.customization?.bgOpacity;
  const glassBlur = state.customization?.glassBlur || 'soft';
  const animationProfile = state.settings?.animationProfile || 'auto';
  const allAnimationsEnabled = state.settings?.allAnimations !== false;

  // Build a stable key to detect actual changes and skip no-op DOM writes
  const propsKey = `${themeId}|${settingsTheme}|${showBg}|${themeMode}|${bgOpacity}|${glassBlur}|${animationProfile}|${allAnimationsEnabled}`;

  const themeData = useMemo(() => {
    const systemAppearance = (settingsTheme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : settingsTheme) as 'light' | 'dark';

    // @ts-ignore
    const theme = THEMES[themeId] || THEMES.default;
    const appearance = (themeMode || systemAppearance) as 'light' | 'dark';
    const isDefault = themeId === 'default';

    // @ts-ignore
    const modeColors = theme[appearance] || THEMES.default.light;

    // Resolve the correct background image for this appearance
    // @ts-ignore
    const bgImageFallback = theme.bgImage || '';
    // @ts-ignore
    const bgImage = appearance === 'dark'
      ? ((theme as any).bgImageDark || bgImageFallback)
      : ((theme as any).bgImageLight || bgImageFallback);

    return { theme, appearance, isDefault, modeColors, bgImage };
  }, [themeId, settingsTheme, themeMode]);

  const lastRequestIdRef = useRef<number>(0);

  useEffect(() => {
    // Skip DOM operations if nothing actually changed
    if (prevPropsRef.current === propsKey) return;
    prevPropsRef.current = propsKey;

    const { theme, appearance, isDefault, modeColors, bgImage } = themeData;
    const root = document.documentElement;
    const requestId = ++lastRequestIdRef.current;
    const isLiteMotion =
      animationProfile === 'lite' ||
      root.classList.contains('perf-lite') ||
      root.classList.contains('no-animations');
    const shouldAnimateThemeSwitch = allAnimationsEnabled && animationProfile !== 'off' && !isLiteMotion;

    // --- Dynamic Image Preloading / Prefetching ---
    // We preload the image and ONLY apply it to the CSS variable once it's ready.
    // This creates an "atomic" transition with no partial loading or white flashes.
    const runImageLoading = async () => {
      if (showBg && bgImage) {
        const img = new Image();
        // @ts-ignore - fetchPriority is supported in modern browsers
        img.fetchPriority = 'high';
        
        const imageLoadPromise = new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve; // Continue even on error to not block UI
        });
        
        img.src = bgImage;
        await imageLoadPromise;
        
        // If a new request has started since we began loading, abort this one
        if (requestId !== lastRequestIdRef.current) return;

        const bgValue = `url("${bgImage}")`;
        const prevBg = prevBgRef.current;

        if (prevBg !== bgValue) {
          root.style.setProperty('--theme-bg-image', bgValue);

          if (shouldAnimateThemeSwitch) {
            root.style.setProperty('--theme-bg-image-prev', prevBg);
            root.classList.remove('bg-image-transitioning');
            void root.offsetHeight; // force reflow
            root.classList.add('bg-image-transitioning');

            const previousTimer = (root as any).__bgTimer as ReturnType<typeof setTimeout> | undefined;
            if (previousTimer) clearTimeout(previousTimer);

            const bgTimer = setTimeout(() => {
              if (requestId === lastRequestIdRef.current) {
                root.classList.remove('bg-image-transitioning');
                root.style.removeProperty('--theme-bg-image-prev');
              }
            }, 360);
            (root as any).__bgTimer = bgTimer;
          } else {
            root.classList.remove('bg-image-transitioning');
            root.style.removeProperty('--theme-bg-image-prev');
          }

          prevBgRef.current = bgValue;
        }
      } else {
        // No background image (either disabled or not present)
        const bgValue = 'none';
        const prevBg = prevBgRef.current;

        if (prevBg !== bgValue) {
          root.style.setProperty('--theme-bg-image', bgValue);
          root.style.removeProperty('--theme-bg-image-prev');
          prevBgRef.current = bgValue;
        }
      }
    };

    // Add the transition class BEFORE changes so CSS picks it up
    if (shouldAnimateThemeSwitch) {
      root.classList.add('theme-switching');
    } else {
      root.classList.remove('theme-switching');
    }

    // Inject <link rel="preload"> so the browser fetches the image at highest priority
    if (showBg && themeData.bgImage) {
      const existingPreload = document.head.querySelector<HTMLLinkElement>('link[data-theme-preload]');
      if (existingPreload) existingPreload.remove();
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = themeData.bgImage;
      link.dataset.themePreload = '1';
      document.head.appendChild(link);
    }

    // Use requestAnimationFrame to batch all DOM writes in one frame
    requestAnimationFrame(() => {
      // --- Appearance classes ---
      if (appearance === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }

      const hasBg = !!(showBg && bgImage);
      if (hasBg) {
        root.classList.add('has-bg-image');
      } else {
        root.classList.remove('has-bg-image');
      }

      // Start the async image loading process
      runImageLoading();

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
      const themesWithStyles: Record<string, string> = {
        'vidro': 'frosted',
        'frutiger-aero': 'aero',
        'y2k': 'cyber',
        'moderno': 'editorial',
        'minimalist': 'brutalist',
        'forest': 'organic',
        'dreamcore': 'liminal',
        'gotico': 'gothic',
        'cartoon': 'cartoon',
        'retro': 'retro-80s',
        'cyber-samurai': 'bushido',
        'solarpunk': 'eco',
        'deep-sea': 'abyssal'
      };

      const styleName = themesWithStyles[themeId];
      if (styleName) {
        root.setAttribute('data-theme-style', styleName);
        const configs: Record<string, [string, string, string]> = {
          'vidro': ['24px', '0.58', '26px'],
          'frutiger-aero': ['20px', '0.65', '24px'],
          'y2k': ['4px', '0.35', '0px'],
          'moderno': ['8px', '0.5', '12px'],
          'minimalist': ['0px', '1', '0px'],
          'forest': ['12px', '0.55', '20px'],
          'dreamcore': ['30px', '0.5', '32px'],
          'gotico': ['10px', '0.7', '8px'],
          'cartoon': ['0px', '1', '16px'],
          'retro': ['6px', '0.8', '0px'],
          'cyber-samurai': ['8px', '0.6', '0px'],
          'solarpunk': ['12px', '0.5', '20px'],
          'deep-sea': ['24px', '0.4', '28px']
        };
        const config = configs[themeId];
        root.style.setProperty('--glass-blur', config[0]);
        root.style.setProperty('--glass-opacity', config[1]);
        root.style.setProperty('--card-radius', config[2]);
      } else {
        root.removeAttribute('data-theme-style');
        if (themeId === 'default') {
          root.style.setProperty('--glass-blur', '0px');
          root.style.setProperty('--glass-opacity', '1');
          root.style.setProperty('--card-radius', '20px');
        } else {
          root.style.setProperty('--glass-blur', '16px');
          root.style.setProperty('--glass-opacity', '0.1');
          root.style.setProperty('--card-radius', '18px');
        }
      }

      root.setAttribute('data-theme-id', themeId);

      root.setAttribute('data-theme-appearance', appearance);

      // Apply user-controlled bgOpacity
      if (bgOpacity !== undefined) {
        root.style.setProperty('--bg-opacity', String(bgOpacity));
      } else {
        root.style.removeProperty('--bg-opacity');
      }

      // Apply user-controlled glass blur override
      if (glassBlur === 'none') {
        root.setAttribute('data-glass-blur', 'none');
      } else if (glassBlur === 'strong') {
        root.setAttribute('data-glass-blur', 'strong');
      } else {
        root.removeAttribute('data-glass-blur');
      }

      // Remove the transitioning class after the animation completes
      const timer = setTimeout(() => {
        root.classList.remove('theme-switching');
      }, shouldAnimateThemeSwitch ? 200 : 0);

      // Cleanup in case component unmounts mid-transition
      return () => clearTimeout(timer);
    });

  }, [allAnimationsEnabled, animationProfile, propsKey, themeData, bgOpacity, glassBlur]);

  return null;
};
