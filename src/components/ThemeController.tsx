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
  const showBg = state.customization?.showThemeBackground === true;
  const themeMode = state.customization?.themeModes?.[themeId] || '';
  const bgOpacity = state.customization?.bgOpacity;
  const glassBlur = state.customization?.glassBlur || 'soft';
  const rawAnimationProfile = state.settings?.animationProfile;
  const animationProfile = rawAnimationProfile === 'lite' || rawAnimationProfile === 'off' ? rawAnimationProfile : 'full';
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
        '--theme-glass-bg': appearance === 'dark' ? 'rgba(10,14,22,0.72)' : 'rgba(255,255,255,0.82)',
        '--theme-glass-border': appearance === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)',
        '--color-sb': modeColors.bg,
        '--color-phys': modeColors.secondary,
      };

      if (!isDefault) {
        Object.entries(mapping).forEach(([key, value]) => root.style.setProperty(key, value));
      } else {
        Object.keys(mapping).forEach(key => root.style.removeProperty(key));
      }

      root.removeAttribute('data-theme-style');
      root.style.setProperty('--glass-blur', isDefault ? '0px' : '18px');
      root.style.setProperty('--glass-opacity', isDefault ? '1' : appearance === 'dark' ? '0.84' : '0.92');
      root.style.setProperty('--card-radius', '24px');

      root.setAttribute('data-theme-id', isDefault ? 'default' : 'themed');
      root.setAttribute('data-theme-name', themeId);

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
