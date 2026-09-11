import type { AppReminder } from '../context/appState';
import { parseDateKey } from '../utils/dateKey';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** Presentation adapter over reminders. Each moved occurrence keeps its original date. */
export function routineOccurrencesForDay(items: AppReminder[], day: string) {
  return items.flatMap(item => {
    if (!item.active || (item.routine?.startsOn && day < item.routine.startsOn)) return [];
    const entries = item.routine?.occurrences || {};
    const origins = new Set<string>();
    if (!item.frequency.length || item.frequency.includes(WEEKDAYS[parseDateKey(day).getDay()]!) || entries[day]) origins.add(day);
    for (const [origin, entry] of Object.entries(entries)) if (entry.movedTo === day) origins.add(origin);
    return Array.from(origins, origin => {
      const entry = entries[origin];
      const movedAway = !!entry?.movedTo && entry.movedTo !== day;
      const status = movedAway ? 'rescheduled' : entry?.status === 'rescheduled' ? 'pending' : entry?.status || 'pending';
      return { item, origin, entry, status, key: `${item.id}:${origin}` };
    });
  }).sort((a, b) => a.item.time.localeCompare(b.item.time) || a.origin.localeCompare(b.origin));
}
