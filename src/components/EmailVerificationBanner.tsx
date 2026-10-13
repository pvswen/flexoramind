import { useCallback, useEffect, useRef, useState } from 'react';
import { MailCheck, RefreshCw } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

/**
 * Contas criadas por email só salvam na nuvem depois da confirmação (regras do Firestore).
 * Este aviso explica isso, reenvia o link e confere a confirmação ao voltar para o app (B2, M11).
 */
export function EmailVerificationBanner() {
  const { user, emailVerificationPending, resendVerificationEmail, refreshEmailVerification } = useAppContext();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'checking' | 'not-yet' | 'error'>('idle');
  const lastAutoCheck = useRef(0);

  const check = useCallback(async (manual: boolean) => {
    if (manual) setStatus('checking');
    try {
      const verified = await refreshEmailVerification();
      if (manual) setStatus(verified ? 'idle' : 'not-yet');
    } catch {
      if (manual) setStatus('error');
    }
  }, [refreshEmailVerification]);

  useEffect(() => {
    if (!emailVerificationPending) return;
    const onReturn = () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastAutoCheck.current < 20_000) return;
      lastAutoCheck.current = Date.now();
      void check(false);
    };
    window.addEventListener('focus', onReturn);
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      window.removeEventListener('focus', onReturn);
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, [emailVerificationPending, check]);

  if (!emailVerificationPending) return null;

  const resend = async () => {
    setStatus('sending');
    try {
      await resendVerificationEmail();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const message = {
    idle: `Enviamos um link para ${user?.email}. Seu progresso só fica salvo na nuvem depois da confirmação.`,
    sending: 'Enviando um novo link…',
    sent: `Link reenviado para ${user?.email}. Confira também a caixa de spam.`,
    checking: 'Conferindo a confirmação…',
    'not-yet': 'Ainda não recebemos a confirmação. Abra o link do email e toque em "Já confirmei".',
    error: 'Não foi possível agora. Tente de novo em alguns minutos.',
  }[status];

  return (
    <div role="status" aria-live="polite" className="mb-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/[0.07] p-4 text-dk dark:text-white">
      <div className="flex items-start gap-3">
        <MailCheck size={20} className="mt-0.5 shrink-0 text-gd" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">Confirme seu email</p>
          <p className="mt-1 text-sm leading-relaxed text-gr dark:text-white/70">{message}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void check(true)}
              disabled={status === 'checking'}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gd px-4 text-sm font-bold text-white disabled:opacity-60"
            >
              <RefreshCw size={15} aria-hidden="true" className={status === 'checking' ? 'animate-spin' : undefined} />
              Já confirmei
            </button>
            <button
              type="button"
              onClick={() => void resend()}
              disabled={status === 'sending'}
              className="inline-flex min-h-10 items-center rounded-xl border border-gd/30 px-4 text-sm font-bold text-gd disabled:opacity-60"
            >
              Reenviar link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
