import { useEffect } from 'react';

type WakeLockSentinelLike = { release: () => Promise<void> };
type WakeLockNavigator = Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } };

/**
 * Modo foco para treino e meditação em andamento (M1, M6): esconde a barra de navegação do celular
 * e mantém a tela acesa enquanto a sessão está aberta, quando o aparelho permite.
 */
export function useFocusMode(active: boolean) {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return;
    document.body.classList.add('focus-mode');
    let lock: WakeLockSentinelLike | null = null;
    let cancelled = false;
    const requestLock = async () => {
      try {
        const wakeLock = (navigator as WakeLockNavigator).wakeLock;
        if (!wakeLock || document.visibilityState !== 'visible') return;
        const sentinel = await wakeLock.request('screen');
        if (cancelled) void sentinel.release();
        else lock = sentinel;
      } catch { /* sem suporte ou bateria fraca: segue sem manter a tela acesa */ }
    };
    void requestLock();
    // O navegador solta a trava quando a aba some; pede de novo ao voltar.
    const onVisible = () => { if (document.visibilityState === 'visible') void requestLock(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.body.classList.remove('focus-mode');
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => undefined);
    };
  }, [active]);
}
