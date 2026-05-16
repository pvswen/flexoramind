const MOJIBAKE_MARKERS = /(\u00c3|\u00c2|\u00e2|\u00c6|\u0192)/;
const BAD_CHARS = /(\u00c3|\u00c2|\u00e2|\u00c6|\u0192|\ufffd)/g;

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
    .replace(/\u00e2\u20ac\u2122/g, '’')
    .replace(/\u00e2\u20ac\u02dc/g, '‘')
    .replace(/\u00e2\u20ac\u0153/g, '“')
    .replace(/\u00e2\u20ac\x9d/g, '”')
    .replace(/\u00e2\u20ac\u009d/g, '”')
    .replace(/\u00e2\u20ac"/g, '”')
    .replace(/\u00e2\u20ac\u201c/g, '–')
    .replace(/\u00e2\u20ac\u201d/g, '—')
    .replace(/\u00e2\u20ac\u00a6/g, '…')
    .replace(/\u00e2\u20ac\u00a2/g, '•')
    .replace(/\u00e2\u2020\u2019/g, '→')
    .replace(/\u00e2\u0153\u00a8/g, '✨')
    .replace(/\u00e2\u201d\u20ac/g, '─')
    .replace(/\u00c2 /g, ' ')
    .replace(/\u00c2\u00a0/g, ' ');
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
