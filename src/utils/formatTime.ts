/**
 * Converte segundos em formato mm:ss (ex: 125 -> "2:05", 5 -> "0:05").
 */
export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Formata duração em texto legível para humanos (ex: "1h 15min" ou "25min").
 */
export function formatDurationHuman(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  if (h > 0) return `${h}h ${m}min`;
  return `${m}min`;
}
