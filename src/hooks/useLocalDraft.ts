import { useEffect, useRef, useState } from 'react';

/** Private, per-user draft. Remote updates never overwrite an edited form. */
export function useLocalDraft<T extends object>(key: string, source: T) {
  const read = () => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) || 'null');
      if (stored && typeof stored === 'object' && Object.keys(source).every(field => typeof (stored as Record<string, unknown>)[field] === typeof (source as Record<string, unknown>)[field])) return stored as T;
    } catch { /* Corrupt drafts fall back to the server value. */ }
    return source;
  };
  const [draft, setDraft] = useState<T>(read);
  const [draftKey, setDraftKey] = useState(key);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(() => JSON.stringify(draft) !== JSON.stringify(source));
  const sourceKey = JSON.stringify(source);
  const identity = useRef(key);
  const sourceRef = useRef(source);
  sourceRef.current = source;
  useEffect(() => {
    if (identity.current !== key) {
      identity.current = key;
      const value = read();
      setDraft(value); setDraftKey(key); setDirty(JSON.stringify(value) !== sourceKey); setError('');
    } else if (!dirty) setDraft(sourceRef.current);
  }, [key, sourceKey, dirty]);
  const update = (patch: Partial<T>) => {
    setDirty(true);
    setDraft(previous => ({ ...previous, ...patch }));
  };
  useEffect(() => {
    if (!dirty || identity.current !== key || draftKey !== key) return;
    try { localStorage.setItem(key, JSON.stringify(draft)); setError(''); }
    catch { setError('Não foi possível proteger o rascunho neste dispositivo. Mantenha a tela aberta até salvar.'); }
  }, [key, draftKey, draft, dirty]);
  const clear = () => {
    try { localStorage.removeItem(key); } catch { /* No destructive retry. */ }
    setDirty(false); setError('');
  };
  return { draft, update, clear, dirty, error };
}
