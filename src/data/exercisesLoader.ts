/**
 * Lazy loader for the exercise catalog.
 *
 * Loads /data/exercises.json from the public directory on demand.
 * This keeps the 821 KB exercises data OUT of the initial JS bundle.
 */
import type { Exercise } from './exerciseTypes';

let _cache: Exercise[] | null = null;
let _inflight: Promise<Exercise[]> | null = null;

export async function loadExercises(): Promise<Exercise[]> {
  if (_cache) return _cache;
  if (_inflight) return _inflight;

  _inflight = fetch('/data/exercises.json')
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load exercises: ${res.status}`);
      return res.json() as Promise<Exercise[]>;
    })
    .then((data) => {
      _cache = data;
      _inflight = null;
      return data;
    })
    .catch((err) => {
      _inflight = null;
      console.error('[exercisesLoader] Failed to load exercises.json:', err);
      throw err;
    });

  return _inflight;
}

/** Returns the cached exercises synchronously (null if not yet loaded). */
export function getExercisesSync(): Exercise[] | null {
  return _cache;
}

/** Pre-warms the cache in the background (fire and forget). */
export function prefetchExercises(): void {
  loadExercises().catch(() => undefined);
}

export type { Exercise };
