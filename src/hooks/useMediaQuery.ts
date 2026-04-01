import { useState, useEffect } from 'react';

/**
 * useMediaQuery — Reactive media query hook.
 *
 * Unlike a static `window.innerWidth` check done at render time, this hook
 * subscribes to `window.matchMedia` change events, triggering a React re-render
 * whenever the viewport crosses the specified breakpoint. This ensures that
 * rotating a tablet or resizing the browser window automatically re-renders
 * components without requiring a full page refresh.
 *
 * @param query  A valid CSS media query string, e.g. `'(max-width: 1023px)'`
 * @returns      `true` when the query matches, `false` otherwise.
 *
 * @example
 * const isMobile = useMediaQuery('(max-width: 1023px)');
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQueryList = window.matchMedia(query);
    const handleChange = (e: MediaQueryListEvent) => setMatches(e.matches);

    // Modern browsers support addEventListener on MediaQueryList
    mediaQueryList.addEventListener('change', handleChange);

    // Sync in case the query result changed between first render and mount
    setMatches(mediaQueryList.matches);

    return () => mediaQueryList.removeEventListener('change', handleChange);
  }, [query]);

  return matches;
}
