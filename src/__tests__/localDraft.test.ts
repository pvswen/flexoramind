import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { useLocalDraft } from '../hooks/useLocalDraft';
beforeEach(() => localStorage.clear());
it('preserves typing when another snapshot arrives and restores after reload', () => {
  const { result, rerender, unmount } = renderHook(({ text }) => useLocalDraft('user:day', { text }), { initialProps: { text: '' } });
  act(() => result.current.update({ text: 'Meu rascunho' }));
  rerender({ text: 'Alteração remota' });
  expect(result.current.draft.text).toBe('Meu rascunho');
  unmount();
  const restored = renderHook(() => useLocalDraft('user:day', { text: '' }));
  expect(restored.result.current.draft.text).toBe('Meu rascunho');
});
it('never copies one user/day draft into another key', () => {
  const { result, rerender } = renderHook(({ key }) => useLocalDraft(key, { text: '' }), { initialProps: { key: 'a:day1' } });
  act(() => result.current.update({ text: 'Privado' }));
  rerender({ key: 'b:day1' });
  expect(result.current.draft.text).toBe('');
  expect(localStorage.getItem('b:day1')).toBeNull();
  expect(JSON.parse(localStorage.getItem('a:day1')!).text).toBe('Privado');
});
it('accepts remote changes only when the form has not been edited', () => {
  const { result, rerender } = renderHook(({ text }) => useLocalDraft('user:day', { text }), { initialProps: { text: 'Inicial' } });
  rerender({ text: 'Novo' });
  expect(result.current.draft.text).toBe('Novo');
});
