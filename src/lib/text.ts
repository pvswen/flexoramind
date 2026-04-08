const MOJIBAKE_MARKERS = /(Ã|Â|â|Æ|ƒ)/;
const BAD_CHARS = /(Ã|Â|â|Æ|ƒ|�)/g;

function score(value: string): number {
  return (value.match(BAD_CHARS) || []).length;
}

function latin1ToUtf8(value: string): string {
  const bytes = new Uint8Array(value.length);
  for (let i = 0; i < value.length; i += 1) {
    bytes[i] = value.charCodeAt(i) & 0xff;
  }
  return new TextDecoder('utf-8').decode(bytes);
}

function normalizeResidual(value: string): string {
  return value
    .replace(/â€™/g, '’')
    .replace(/â€˜/g, '‘')
    .replace(/â€œ/g, '“')
    .replace(/â€\x9d/g, '”')
    .replace(/â€\u009d/g, '”')
    .replace(/â€"/g, '”')
    .replace(/â€“/g, '–')
    .replace(/â€”/g, '—')
    .replace(/â€¦/g, '…')
    .replace(/â€¢/g, '•')
    .replace(/â†’/g, '→')
    .replace(/âœ¨/g, '✨')
    .replace(/â”€/g, '─')
    .replace(/Â /g, ' ')
    .replace(/Â /g, ' ');
}

export function fixMojibake(value: string): string {
  if (!value || !MOJIBAKE_MARKERS.test(value)) return value;

  let best = value;
  let bestScore = score(value);
  let candidate = value;

  for (let i = 0; i < 3; i += 1) {
    candidate = normalizeResidual(latin1ToUtf8(candidate));
    const nextScore = score(candidate);
    if (nextScore < bestScore) {
      best = candidate;
      bestScore = nextScore;
    }
    if (nextScore === 0) break;
  }

  return normalizeResidual(best);
}
