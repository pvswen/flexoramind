import { useEffect, useRef, useCallback } from 'react';
import { SOUNDS, THEME_SFX, THEMES } from '../constants';
import { useAppContext } from '../context/AppContext';
import { Howl } from 'howler';

export const useSound = () => {
  const { state, updateSettings } = useAppContext();
  const audioRefs = useRef<{ [key: string]: Howl }>({});
  const themeId = state.customization?.themeId || 'default';

  const isSoundEnabled = state.settings?.notificationSound !== false;

  useEffect(() => {
    // Cleanup previous sounds
    Object.keys(audioRefs.current).forEach((key) => {
      audioRefs.current[key].unload();
    });
    audioRefs.current = {};

    // Get the SFX set for the current theme, or default if theme sounds are disabled
    const useThemeSounds = state.customization?.useThemeSounds !== false;
    // @ts-ignore
    const currentSFX = useThemeSounds ? (THEME_SFX[themeId] || THEME_SFX.default) : THEME_SFX.default;

    // Load combined list of base sounds and theme-specific SFX
    const allSoundsToLoad = {
      ...SOUNDS,
      ...currentSFX
    };

    // Smart preloading for week connections: always preload UI clicks for zero-lag,
    // but lazy-load larger success/XP sounds in the background.
    Object.entries(allSoundsToLoad).forEach(([key, url]) => {
      const isCritical = key === 'UI';
      
      const howl = new Howl({
        src: [url as string],
        preload: isCritical, // Only preload the UI bump immediately
      });
      
      audioRefs.current[key] = howl;

      // Stagger loading for non-critical reward sounds only when the browser is idle
      // It avoids competing with large background images and the initial render blocking
      if (!isCritical) {
        if ('requestIdleCallback' in window) {
          window.requestIdleCallback(() => {
            howl.load();
          }, { timeout: 3000 });
        } else {
          // Fallback for Safari & older browsers
          setTimeout(() => howl.load(), 2000);
        }
      }
    });

    return () => {
      // Cleanup on unmount or theme change
      Object.keys(audioRefs.current).forEach((key) => {
        audioRefs.current[key].unload();
      });
    };
  }, [themeId, state.customization?.useThemeSounds]);

  const playSound = useCallback((soundKey: keyof typeof SOUNDS) => {
    if (!isSoundEnabled) return;

    const howl = audioRefs.current[soundKey];
    if (howl) {
      howl.stop();
      howl.play();
    }
  }, [isSoundEnabled]);

  const toggleSound = () => {
    updateSettings({ notificationSound: !isSoundEnabled });
  };

  return { playSound, isSoundEnabled, toggleSound };
};
