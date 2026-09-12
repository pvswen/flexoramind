/**
 * Estima as calorias queimadas com base no número de passos (~0.04 kcal por passo).
 */
export function stepsToCalories(steps: number): number {
  return Math.round(Math.max(0, steps || 0) * 0.04);
}

/**
 * Converte passos em distância em quilômetros (~0.75m por passo).
 */
export function stepsToDistanceKm(steps: number): string {
  return (Math.max(0, steps || 0) * 0.00075).toFixed(1);
}

/**
 * Conta palavras em um texto com tratamento seguro para strings vazias e múltiplos espaços.
 */
export function countWords(value?: string): number {
  if (!value) return 0;
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
