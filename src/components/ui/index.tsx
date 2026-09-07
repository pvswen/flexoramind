import React, { forwardRef, useEffect, useId, useRef } from 'react';
import { cn } from '../../lib/utils';
import { LoaderCircle, X } from 'lucide-react';

export const Button = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger'; busy?: boolean }>(function Button({ variant = 'primary', busy, children, className, disabled, ...props }, ref) {
  return <button ref={ref} type="button" {...props} className={cn('ui-button', `ui-button--${variant}`, className)} disabled={disabled || busy} aria-busy={busy || undefined}>{busy && <LoaderCircle size={16} className="ui-loading-spinner" aria-hidden="true" />}{children}</button>;
});
export function Surface({ className, ...props }: React.HTMLAttributes<HTMLElement>) { return <section {...props} className={cn('ui-surface', className)} />; }
export function Alert({ children, tone = 'info' }: { children: React.ReactNode; tone?: 'info' | 'error' }) { return <div className={`ui-alert ui-alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</div>; }
export function TextField({ label, error, id, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  return <div className="ui-field"><label htmlFor={fieldId}>{label}</label><input {...props} id={fieldId} className={cn('ui-input', props.className)} aria-invalid={!!error} aria-describedby={error ? `${fieldId}-error` : props['aria-describedby']} />{error && <p id={`${fieldId}-error`} className="ui-field-error">{error}</p>}</div>;
}
export function EmptyState({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) { return <div className="ui-empty"><h2>{title}</h2>{children && <p>{children}</p>}{action}</div>; }
/** Native dialog provides focus containment and keyboard dismissal. */
export function Dialog({ title, children, onClose, busy = false, className }: { title: string; children: React.ReactNode; onClose: () => void; busy?: boolean; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => { dialog.close(); document.body.style.overflow = previousOverflow; opener?.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    const back = (event: Event) => { event.preventDefault(); if (!busy) closeRef.current(); };
    window.addEventListener('app-back-request', back);
    return () => window.removeEventListener('app-back-request', back);
  }, [busy]);
  return <dialog ref={ref} className={cn('ui-dialog', className)} aria-labelledby={titleId} aria-busy={busy || undefined} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}><div className="ui-dialog-heading"><h2 id={titleId}>{title}</h2><Button variant="secondary" disabled={busy} onClick={onClose} aria-label="Fechar diálogo"><X size={18} aria-hidden="true" /></Button></div>{children}</dialog>;
}
