/** Faixas plausíveis para números digitados pela pessoa (B17). Fora delas o botão Salvar fica desativado. */
export const RANGES = {
  weightKg: [20, 400],
  heightCm: [80, 260],
  bodyFatPct: [2, 70],
  goalValue: [0.01, 1_000_000],
} as const;

export function inRange(value: unknown, range: readonly [number, number]): boolean {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n >= range[0] && n <= range[1];
}

export function rangeMessage(label: string, range: readonly [number, number], unit: string): string {
  return `${label} deve ficar entre ${range[0].toLocaleString('pt-BR')} e ${range[1].toLocaleString('pt-BR')} ${unit}.`;
}
