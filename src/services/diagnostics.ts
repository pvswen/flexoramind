import { Capacitor } from '@capacitor/core';

type DiagnosticCode = 'unexpected' | 'permission-denied' | 'unavailable' | 'network' | 'chunk-load';
export interface Diagnostic { code: DiagnosticCode; fingerprint: string; version: string; platform: string; at: string }

export function diagnosticFor(error: unknown): Diagnostic {
  const candidate = error && typeof error === 'object' ? error as { code?: unknown; name?: unknown; message?: unknown } : {};
  const code: DiagnosticCode = candidate.code === 'permission-denied' ? 'permission-denied'
    : candidate.code === 'unavailable' ? 'unavailable'
      : candidate.code === 'auth/network-request-failed' ? 'network'
        : typeof candidate.message === 'string' && candidate.message.includes('dynamically imported module') ? 'chunk-load' : 'unexpected';
  // No messages, stack traces, URL parameters, identifiers or health data leave the client.
  const category = `${code}:${['TypeError', 'RangeError', 'ReferenceError'].includes(String(candidate.name)) ? candidate.name : 'Error'}`;
  let hash = 0;
  for (const char of category) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return { code, fingerprint: (hash >>> 0).toString(16).padStart(8, '0'), version: __APP_VERSION__, platform: Capacitor.getPlatform(), at: new Date().toISOString() };
}

let lastSentAt = 0;
let transport: ((diagnostic: Diagnostic) => Promise<void>) | undefined;
export function configureDiagnostics(sender: (diagnostic: Diagnostic) => Promise<void>): void { transport = sender; }
export function recordDiagnostic(error: unknown): void {
  const diagnostic = diagnosticFor(error);
  try {
    const raw: unknown = JSON.parse(localStorage.getItem('flexoramind:diagnostics') || '[]');
    const recent = Array.isArray(raw) ? raw.slice(-19) : [];
    localStorage.setItem('flexoramind:diagnostics', JSON.stringify([...recent, diagnostic]));
  } catch { /* unavailable local storage */ }
  console.error('[FlexoraMind]', diagnostic.code, diagnostic.fingerprint);
  if (import.meta.env.VITE_ERROR_REPORTING !== 'true' || Date.now() - lastSentAt < 60_000) return;
  lastSentAt = Date.now();
  void transport?.(diagnostic).catch(() => undefined);
}

export function registerDiagnostics(): void {
  window.addEventListener('error', event => recordDiagnostic(event.error));
  window.addEventListener('unhandledrejection', event => recordDiagnostic(event.reason));
}
