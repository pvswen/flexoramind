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

    // Preload sounds using Howler for zero-delay playback
    Object.entries(allSoundsToLoad).forEach(([key, url]) => {
      audioRefs.current[key] = new Howl({
        src: [url as string],
        preload: true,
      });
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
