import { useEffect, useRef } from 'react';
import { SOUNDS } from '../constants';
import { useAppContext } from '../context/AppContext';
import { Howl } from 'howler';

export const useSound = () => {
  const { state, updateSettings } = useAppContext();
  const audioRefs = useRef<{ [key: string]: Howl }>({});

  const isSoundEnabled = state.settings?.notificationSound !== false;

  useEffect(() => {
    // Preload sounds using Howler for zero-delay playback
    Object.entries(SOUNDS).forEach(([key, url]) => {
      audioRefs.current[key] = new Howl({
        src: [url],
        preload: true,
      });
    });

    return () => {
      // Cleanup
      Object.keys(audioRefs.current).forEach((key) => {
        audioRefs.current[key].unload();
      });
    };
  }, []);

  const playSound = (soundKey: keyof typeof SOUNDS) => {
    if (!isSoundEnabled) return;

    const howl = audioRefs.current[soundKey];
    if (howl) {
      howl.play();
    }
  };

  const toggleSound = () => {
    updateSettings({ notificationSound: !isSoundEnabled });
  };

  return { playSound, isSoundEnabled, toggleSound };
};
