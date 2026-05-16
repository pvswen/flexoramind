const GRATITUDE_MARKER = /\n{2,}Gratid(?:a|\u00e3)o de hoje:\s*\n-\s*/i;
const SYSTEM_ENTRY_LINE = /^\[[^\]]+:\s*[^\]]+\]$/;

export function splitDiaryText(value: string | undefined | null): { body: string; gratitude: string; activityLines: string[] } {
  const text = value || '';
  const match = text.match(GRATITUDE_MARKER);

  const bodySource = !match || typeof match.index !== 'number'
    ? text
    : text.slice(0, match.index);
  const gratitude = !match || typeof match.index !== 'number'
    ? ''
    : text.slice(match.index + match[0].length).trim();
  const bodyLines = bodySource.split('\n');
  const activityLines = bodyLines
    .map((line) => line.trim())
    .filter((line) => SYSTEM_ENTRY_LINE.test(line));
  const body = bodyLines
    .filter((line) => !SYSTEM_ENTRY_LINE.test(line.trim()))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    body,
    gratitude,
    activityLines,
  };
}

export function composeDiaryText(body: string, gratitude: string): string {
  const cleanBody = body.trim();
  const cleanGratitude = gratitude.trim();

  if (!cleanGratitude) {
    return cleanBody;
  }

  return `${cleanBody}\n\nGratidao de hoje:\n- ${cleanGratitude}`.trim();
}

export function countDiaryWords(value: string): number {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}
