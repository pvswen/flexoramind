import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/utils';
import { useModalDismiss } from '../hooks/useModalDismiss';

/**
 * Diálogo do próprio app no lugar de `window.confirm` e `window.prompt` (M9): segue o tema,
 * funciona dentro do app nativo e fecha com voltar ou Esc.
 */
export function AppDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive = false,
  input,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  /** Com `input`, o diálogo pede um número e o devolve em `onConfirm`. */
  input?: { label: string; initialValue: string; inputMode?: 'decimal' | 'numeric' | 'text'; validate?: (value: string) => string | null };
  onConfirm: (value?: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(input?.initialValue ?? '');
  useEffect(() => { if (open) setValue(input?.initialValue ?? ''); }, [open, input?.initialValue]);
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalDismiss(open, onCancel, dialogRef);
  if (!open || typeof document === 'undefined') return null;

  const error = input?.validate ? input.validate(value) : null;
  const submit = () => {
    if (error) return;
    onConfirm(input ? value : undefined);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[4000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(event) => { if (event.target === event.currentTarget) onCancel(); }}
    >
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="app-dialog-title" className="w-full max-w-sm rounded-[28px] bg-sb p-6 shadow-2xl">
        <h2 id="app-dialog-title" className="text-lg font-bold text-dk dark:text-white">{title}</h2>
        {message && <p className="mt-2 text-sm leading-relaxed text-gr dark:text-white/65">{message}</p>}
        {input && (
          <form onSubmit={(event) => { event.preventDefault(); submit(); }} className="mt-4">
            <label className="block text-xs font-bold text-gr dark:text-white/60" htmlFor="app-dialog-input">{input.label}</label>
            <input
              id="app-dialog-input"
              autoFocus
              type="text"
              inputMode={input.inputMode || 'decimal'}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="mt-1.5 w-full rounded-xl border-2 border-transparent bg-cr p-3 text-sm font-medium outline-none focus:border-gd dark:bg-white/5 dark:text-white"
            />
            {error && <p role="alert" className="mt-2 text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>}
          </form>
        )}
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onCancel} className="flex-1 rounded-xl bg-cr py-3 text-sm font-bold text-gr transition-colors hover:bg-gp dark:bg-white/5 dark:text-white/70">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!!error}
            className={cn('flex-1 rounded-xl py-3 text-sm font-bold text-white transition-opacity disabled:opacity-50', destructive ? 'bg-red-700' : 'bg-gd')}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
