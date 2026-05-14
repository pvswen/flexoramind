import React from 'react';
import { createPortal } from 'react-dom';
import { Download, Info, Plus, Smartphone, X } from 'lucide-react';
import { CardGlow } from './CardGlow';
import { usePwaInstallPrompt } from '../hooks/usePwaInstallPrompt';
import { cn, glassCardClass } from '../lib/utils';
import { triggerHaptic } from '../utils/haptic';

type InstallButtonTone = 'light' | 'dark' | 'compact';

function ManualInstallSheet({
  isOpen,
  isIos,
  onClose,
}: {
  isOpen: boolean;
  isIos: boolean;
  onClose: () => void;
}) {
  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/55 p-4 backdrop-blur-md sm:items-center">
      <div className="w-full max-w-sm rounded-[28px] border border-black/8 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-zinc-950">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gd/10 text-gd">
              <Smartphone size={20} />
            </div>
            <div>
              <h3 className="text-base font-black text-dk dark:text-white">Adicionar à tela inicial</h3>
              <p className="mt-0.5 text-[12px] font-semibold leading-snug text-gr dark:text-white/55">
                Seu navegador precisa concluir a instalação pelo menu.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-gr transition-colors active:bg-black/10 dark:bg-white/8 dark:text-white/60"
            aria-label="Fechar instruções de instalação"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-2.5">
          {(isIos
            ? ['Toque no botão de compartilhar do Safari.', 'Escolha Adicionar à Tela de Início.', 'Confirme em Adicionar.']
            : ['Abra o menu do navegador.', 'Escolha Instalar app ou Adicionar à tela inicial.', 'Confirme a instalação do FlexoraMind.']
          ).map((step, index) => (
            <div key={step} className="flex items-center gap-3 rounded-2xl border border-black/5 bg-black/[0.025] px-3 py-2.5 dark:border-white/8 dark:bg-white/[0.03]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gd/10 text-[11px] font-black text-gd">
                {index + 1}
              </span>
              <p className="text-[12.5px] font-semibold leading-snug text-dk dark:text-white/80">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function PwaInstallButton({
  label = 'Instalar app',
  className,
  tone = 'light',
}: {
  label?: string;
  className?: string;
  tone?: InstallButtonTone;
}) {
  const installPrompt = usePwaInstallPrompt();
  const [manualOpen, setManualOpen] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);

  if (!installPrompt.isWebsite) return null;

  const handleInstall = async () => {
    triggerHaptic('light');
    const result = await installPrompt.install();

    if (result.type === 'manual') {
      setManualOpen(true);
      return;
    }

    if (result.type === 'prompted') {
      setStatus(result.outcome === 'accepted' ? 'Instalação iniciada.' : 'Você pode instalar depois.');
      window.setTimeout(() => setStatus(null), 2600);
    }
  };

  const classes =
    tone === 'dark'
      ? 'border border-white/15 bg-white/8 px-5 py-3 text-[11px] font-black uppercase tracking-[0.18em] text-white hover:bg-white/12'
      : tone === 'compact'
        ? 'rounded-xl bg-gd/10 px-3 py-1.5 text-[12px] font-bold text-gd hover:bg-gd/15'
        : 'bg-linear-to-r from-gd to-gm px-5 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-white shadow-lg shadow-gd/20 hover:opacity-95';

  return (
    <>
      <div className="flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={handleInstall}
          className={cn('inline-flex items-center justify-center gap-2 rounded-[16px] transition-all active:scale-95', classes, className)}
        >
          <Download size={tone === 'compact' ? 14 : 15} />
          {installPrompt.isPromptReady ? label : tone === 'compact' ? 'Adicionar' : 'Adicionar à tela inicial'}
        </button>
        {status && <span className="text-[10px] font-bold text-gd">{status}</span>}
      </div>
      <ManualInstallSheet isOpen={manualOpen} isIos={installPrompt.isIos} onClose={() => setManualOpen(false)} />
    </>
  );
}

export function PwaInstallCard({ className }: { className?: string }) {
  const installPrompt = usePwaInstallPrompt();
  const [manualOpen, setManualOpen] = React.useState(false);

  if (!installPrompt.isWebsite) return null;

  const handleInstall = async () => {
    triggerHaptic('light');
    const result = await installPrompt.install();
    if (result.type === 'manual') setManualOpen(true);
  };

  return (
    <>
      <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6', className)}>
        <div className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-gd to-gm opacity-70" />
        <CardGlow />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gd/20 bg-gd/10 text-gd">
              <Smartphone size={22} />
            </div>
            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-gd">
                <Plus size={12} />
                App web
              </div>
              <h3 className="text-base font-black leading-tight text-dk dark:text-white">Instale o FlexoraMind no seu dispositivo</h3>
              <p className="mt-1 text-[12px] font-semibold leading-relaxed text-gr dark:text-white/55">
                Acesse pela tela inicial, com visual de aplicativo e sem precisar abrir o navegador.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[16px] bg-linear-to-r from-gd to-gm px-5 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-white shadow-lg shadow-gd/20 transition-all hover:opacity-95 active:scale-95"
          >
            <Download size={15} />
            {installPrompt.isPromptReady ? 'Instalar agora' : 'Adicionar'}
          </button>
        </div>
        {!installPrompt.isPromptReady && (
          <div className="relative z-10 mt-3 flex items-center gap-2 rounded-2xl border border-black/5 bg-black/[0.025] px-3 py-2 text-[11px] font-semibold text-gr dark:border-white/8 dark:bg-white/[0.03] dark:text-white/45">
            <Info size={13} className="shrink-0 text-gd" />
            Se o botão nativo não aparecer, use o menu do navegador para adicionar à tela inicial.
          </div>
        )}
      </div>
      <ManualInstallSheet isOpen={manualOpen} isIos={installPrompt.isIos} onClose={() => setManualOpen(false)} />
    </>
  );
}
