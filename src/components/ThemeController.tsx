import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { CustomTheme } from '../context/AppContext';
import { useBilling } from '../billing/BillingContext';
import { THEMES } from '../data/themes';

// Shared <style> element injected into <head> for batch CSS variable updates.
// Using a single stylesheet write causes one style recalculation instead of
// one per setProperty call - important for smooth theme switching on mobile.
let _themeStyleEl: HTMLStyleElement | null = null;
function getThemeStyleEl(): HTMLStyleElement {
  if (!_themeStyleEl || !document.head.contains(_themeStyleEl)) {
    _themeStyleEl = document.createElement('style');
    _themeStyleEl.id = 'theme-vars';
    document.head.appendChild(_themeStyleEl);
  }
  return _themeStyleEl;
}

type ThemeModeColors = {
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  card: string;
  text: string;
};

function resolveCustomThemeColors(theme: CustomTheme, appearance: 'light' | 'dark'): ThemeModeColors {
  return appearance === 'dark'
    ? {
        primary: theme.primaryDark,
        secondary: theme.secondaryDark,
        accent: theme.accentDark,
        bg: theme.bgDark,
        card: theme.cardDark,
        text: theme.textDark,
      }
    : {
        primary: theme.primaryLight,
        secondary: theme.secondaryLight,
        accent: theme.accentLight,
        bg: theme.bgLight,
        card: theme.cardLight,
        text: theme.textLight,
      };
}

function resolveGlassDepthVars({
  appearance,
  glassBlur,
  isDefault,
}: {
  appearance: 'light' | 'dark';
  glassBlur: 'none' | 'soft' | 'strong';
  isDefault: boolean;
}) {
  const isDark = appearance === 'dark';

  if (glassBlur === 'none') {
    return {
      cardBlur: '0px',
      chromeBlur: '0px',
      opacity: isDefault ? '1' : isDark ? '0.94' : '0.98',
      cardShadow: isDark
        ? '0 8px 22px rgba(0, 0, 0, 0.20)'
        : '0 6px 18px rgba(15, 23, 42, 0.045)',
      chromeShadow: isDark
        ? '0 10px 26px rgba(0, 0, 0, 0.24)'
        : '0 6px 18px rgba(15, 23, 42, 0.055)',
    };
  }

  if (glassBlur === 'strong') {
    return {
      cardBlur: isDefault ? '0px' : '32px',
      chromeBlur: isDefault ? '0px' : '28px',
      opacity: isDefault ? '1' : isDark ? '0.76' : '0.84',
      cardShadow: isDark
        ? '0 30px 68px rgba(0, 0, 0, 0.48)'
        : '0 18px 42px rgba(15, 23, 42, 0.11)',
      chromeShadow: isDark
        ? '0 24px 54px rgba(0, 0, 0, 0.42)'
        : '0 16px 38px rgba(15, 23, 42, 0.10)',
    };
  }

  return {
    cardBlur: isDefault ? '0px' : '18px',
    chromeBlur: isDefault ? '0px' : '20px',
    opacity: isDefault ? '1' : isDark ? '0.84' : '0.92',
    cardShadow: isDark
      ? '0 22px 46px rgba(0, 0, 0, 0.32)'
      : '0 12px 30px rgba(15, 23, 42, 0.07)',
    chromeShadow: isDark
      ? '0 18px 38px rgba(0, 0, 0, 0.28)'
      : '0 10px 26px rgba(15, 23, 42, 0.08)',
  };
}

export const ThemeController = () => {
  const { state } = useAppContext();
  const { entitlements } = useBilling();
  const prevPropsRef = useRef<string>('');

  // Detectar preferência do sistema imediatamente
  const getSystemPreference = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  };

  const [systemIsDark, setSystemIsDark] = useState(() => getSystemPreference());

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemIsDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Forçar aplicação imediata do tema na inicialização
  useEffect(() => {
    const root = document.documentElement;
    const systemAppearance = getSystemPreference() ? 'dark' : 'light';
    
    if (state.settings?.theme === 'system') {
      // Aplicar classe imediatamente para evitar flash
      if (systemAppearance === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }
    }
  }, []);
  const prevBgRef = useRef<string>('none');
  const prevVisualKeyRef = useRef<string>('');
  const bgTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastPreloadHrefRef = useRef<string>('');
  const lastRequestIdRef = useRef<number>(0);

  const themeId = state.customization?.themeId || 'default';
  const settingsTheme = state.settings?.theme || 'light';
  const showBg = state.customization?.showThemeBackground === true;
  const themeMode = state.customization?.themeModes?.[themeId] || '';
  const bgOpacity = state.customization?.bgOpacity;
  const glassBlur = state.customization?.glassBlur || 'soft';
  const rawAnimationProfile = state.settings?.animationProfile;
  const animationProfile =
    rawAnimationProfile === 'auto' ||
    rawAnimationProfile === 'lite' ||
    rawAnimationProfile === 'off'
      ? rawAnimationProfile
      : 'full';
  const allAnimationsEnabled = state.settings?.allAnimations !== false;

  // Stable key to skip no-op DOM work.
  const propsKey = `${themeId}|${settingsTheme}|${showBg}|${themeMode}|${bgOpacity}|${glassBlur}|${animationProfile}|${allAnimationsEnabled}`;

  const themeData = useMemo(() => {
    const systemAppearance = (settingsTheme === 'system'
      ? (systemIsDark ? 'dark' : 'light')
      : settingsTheme) as 'light' | 'dark';

    const customTheme = state.customization?.customThemes?.find((t) => t.id === themeId);

    if (customTheme) {
      const appearance = (themeMode || systemAppearance) as 'light' | 'dark';
      return {
        appearance,
        isDefault: false,
        modeColors: resolveCustomThemeColors(customTheme, appearance),
        bgImage: entitlements.premiumThemes ? customTheme.bgImageUrl || '' : '',
      };
    }

    const theme = (THEMES as Record<string, any>)[themeId] || THEMES.default;
    const appearance = (themeMode || systemAppearance) as 'light' | 'dark';
    const bgImageFallback = theme.bgImage || '';
    const bgImage = appearance === 'dark'
      ? (theme.bgImageDark || bgImageFallback)
      : (theme.bgImageLight || bgImageFallback);

    return {
      appearance,
      isDefault: themeId === 'default',
      modeColors: (theme[appearance] || THEMES.default.light) as ThemeModeColors,
      bgImage,
    };
  }, [themeId, settingsTheme, themeMode, state.customization?.customThemes, systemIsDark, entitlements.premiumThemes]);

  useEffect(() => {
    if (prevPropsRef.current === propsKey) return;
    prevPropsRef.current = propsKey;

    const { appearance, isDefault, modeColors, bgImage } = themeData;
    const root = document.documentElement;
    const requestId = ++lastRequestIdRef.current;
    const hasBg = showBg && !!bgImage;
    const bgValue = hasBg ? `url("${bgImage}")` : 'none';

    const isAutoMobile =
      animationProfile === 'auto' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1179px)').matches;
    const isLiteMotion =
      isAutoMobile ||
      animationProfile === 'lite' ||
      root.classList.contains('perf-lite') ||
      root.classList.contains('no-animations');

    const visualKey = `${themeId}|${appearance}|${hasBg ? bgImage : 'none'}`;
    const shouldAnimateThemeSwitch =
      allAnimationsEnabled &&
      animationProfile !== 'off' &&
      !isLiteMotion &&
      prevVisualKeyRef.current.length > 0 &&
      prevVisualKeyRef.current !== visualKey;
    prevVisualKeyRef.current = visualKey;

    if (shouldAnimateThemeSwitch) {
      root.classList.add('theme-switching');
    } else {
      root.classList.remove('theme-switching');
    }

    if (hasBg && bgImage && !bgImage.startsWith('data:') && lastPreloadHrefRef.current !== bgImage) {
      lastPreloadHrefRef.current = bgImage;
      const existingPreload = document.head.querySelector<HTMLLinkElement>('link[data-theme-preload]');
      if (existingPreload) existingPreload.remove();
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = bgImage;
      link.dataset.themePreload = '1';
      document.head.appendChild(link);
    }

    let cancelled = false;
    let themeTimer: ReturnType<typeof setTimeout> | null = null;

    const applyBackgroundValue = () => {
      const prevBg = prevBgRef.current;
      if (prevBg === bgValue) return;

      root.style.setProperty('--theme-bg-image', bgValue);

      if (hasBg && shouldAnimateThemeSwitch && prevBg !== 'none') {
        root.style.setProperty('--theme-bg-image-prev', prevBg);
        root.classList.remove('bg-image-transitioning');
        void root.offsetWidth;
        root.classList.add('bg-image-transitioning');

        if (bgTimerRef.current) clearTimeout(bgTimerRef.current);
        bgTimerRef.current = setTimeout(() => {
          if (!cancelled && requestId === lastRequestIdRef.current) {
            root.classList.remove('bg-image-transitioning');
            root.style.removeProperty('--theme-bg-image-prev');
          }
          bgTimerRef.current = null;
        }, 340);
      } else {
        if (bgTimerRef.current) {
          clearTimeout(bgTimerRef.current);
          bgTimerRef.current = null;
        }
        root.classList.remove('bg-image-transitioning');
        root.style.removeProperty('--theme-bg-image-prev');
      }

      prevBgRef.current = bgValue;
    };

    const runImageLoading = async () => {
      if (!hasBg) {
        applyBackgroundValue();
        return;
      }

      if (prevBgRef.current === bgValue) return;

      if (!bgImage || bgImage.startsWith('data:')) {
        applyBackgroundValue();
        return;
      }

      const img = new Image();
      img.decoding = 'async';
      (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';

      const imageLoadPromise = new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });

      img.src = bgImage;
      await imageLoadPromise;

      if (cancelled || requestId !== lastRequestIdRef.current) return;
      applyBackgroundValue();
    };

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      if (cancelled || requestId !== lastRequestIdRef.current) return;

      if (appearance === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }

      if (hasBg) {
        root.classList.add('has-bg-image');
      } else {
        root.classList.remove('has-bg-image');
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
        '--theme-glass-bg': appearance === 'dark' ? 'rgba(10,14,22,0.72)' : 'rgba(255,255,255,0.82)',
        '--theme-glass-border': appearance === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)',
        '--color-sb': modeColors.bg,
        '--color-phys': modeColors.secondary,
        '--theme-corpo': modeColors.secondary,
      };

      const styleEl = getThemeStyleEl();
      if (isDefault) {
        styleEl.textContent = '';
      } else {
        const rules = Object.entries(mapping).map(([k, v]) => `${k}:${v}`).join(';');
        styleEl.textContent = `:root{${rules}}`;
      }

      const effectiveGlassBlur = isLiteMotion && glassBlur === 'strong' ? 'soft' : glassBlur;
      const glassDepthVars = resolveGlassDepthVars({
        appearance,
        glassBlur: effectiveGlassBlur,
        isDefault,
      });
      root.style.setProperty('--glass-blur', glassDepthVars.cardBlur);
      root.style.setProperty('--glass-chrome-blur', glassDepthVars.chromeBlur);
      root.style.setProperty('--glass-opacity', glassDepthVars.opacity);
      root.style.setProperty('--glass-card-shadow', glassDepthVars.cardShadow);
      root.style.setProperty('--glass-chrome-shadow', glassDepthVars.chromeShadow);
      root.style.setProperty('--card-radius', '24px');

      root.setAttribute('data-theme-id', isDefault ? 'default' : 'themed');
      root.setAttribute('data-theme-name', themeId);
      root.setAttribute('data-theme-appearance', appearance);

      if (bgOpacity !== undefined) {
        const clampedOpacity = Math.min(1, Math.max(0, bgOpacity));
        root.style.setProperty('--bg-opacity', String(clampedOpacity));
      } else {
        root.style.removeProperty('--bg-opacity');
      }

      if (effectiveGlassBlur === 'none') {
        root.setAttribute('data-glass-blur', 'none');
      } else if (effectiveGlassBlur === 'strong') {
        root.setAttribute('data-glass-blur', 'strong');
      } else {
        root.removeAttribute('data-glass-blur');
      }

      themeTimer = setTimeout(() => {
        if (!cancelled && requestId === lastRequestIdRef.current) {
          root.classList.remove('theme-switching');
        }
      }, shouldAnimateThemeSwitch ? 220 : 0);

      void runImageLoading();
    });

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (themeTimer) {
        clearTimeout(themeTimer);
      }
      if (bgTimerRef.current) {
        clearTimeout(bgTimerRef.current);
        bgTimerRef.current = null;
      }
    };
  }, [allAnimationsEnabled, animationProfile, propsKey, themeData, bgOpacity, glassBlur, showBg, themeId]);

  return null;
};

