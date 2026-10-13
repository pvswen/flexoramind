import { useMemo } from 'react';
import { getJourneyDay } from '../utils/journey';
import { useLocalDateKey } from './useLocalDateKey';

/** Dia da jornada que avança à meia-noite local, mesmo com o app aberto. */
export function useJourneyDay(startDate?: string): number {
  const todayKey = useLocalDateKey();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => getJourneyDay(startDate), [startDate, todayKey]);
}
