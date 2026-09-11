import { useCallback, useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import { completeLinkedOccurrence, type ActivityReference, type RoutineLink } from '../domain/product';
import type { AppState } from './appState';

/** Device-local selection; completed references are synced with the occurrence. */
export function useRoutineJourney(uid: string | undefined, setState: Dispatch<SetStateAction<AppState>>) {
  const selection = useRef<RoutineLink | null>(null);
  const key = `flexoramind:routine-session:${uid || 'public'}`;
  useEffect(() => {
    selection.current = null;
    try {
      const candidate = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (candidate && ['itemId','origin','day','destination'].every(field => typeof candidate[field] === 'string')) selection.current = candidate;
    } catch { /* Invalid selection is ignored. */ }
  }, [key]);
  const beginRoutineActivity = useCallback((link: RoutineLink) => {
    selection.current = link;
    try { sessionStorage.setItem(key, JSON.stringify(link)); } catch { /* Current session remains usable. */ }
  }, [key]);
  const completeRoutineActivity = useCallback((activity: ActivityReference) => {
    const link = selection.current;
    setState(state => completeLinkedOccurrence(state, link, activity));
    const destination = { workout: 'treinos', meal: 'refeicoes', pause: 'meditacao', diary: 'diario', checkin: 'mental', sleep: 'sono' }[activity.kind];
    if (link?.day === activity.date && link.destination === destination) {
      selection.current = null;
      try { sessionStorage.removeItem(key); } catch { /* Completion itself remains in the durable sync queue. */ }
    }
  }, [setState, key]);
  return { beginRoutineActivity, completeRoutineActivity };
}
