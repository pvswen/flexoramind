import React, { useMemo } from 'react';
import { ArrowRight, Download, RefreshCw, X } from 'lucide-react';
import { cn, glassCardClass } from '../lib/utils';
import { useBetaUpdate } from '../context/BetaUpdateContext';

function formatCheckedAt(value: number | null) {
  if (!value) return 'Ainda n\u00e3o verificado';
  return new Date(value).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function BetaUpdateBanner({ onOpenConfig }: { onOpenConfig: () => void }) {
  const { manifest, checkedAt, isBannerVisible, openUpdate, dismissUpdate } = useBetaUpdate();

  const summary = useMemo(() => {
    if (!manifest) return '';
    return manifest.summary || manifest.notes?.[0] || 'Nova vers\u00e3o beta dispon\u00edvel para teste.';
  }, [manifest]);

  if (!isBannerVisible || !manifest) return null;

  return (
    <div className={cn(glassCardClass, 'mb-4 overflow-hidden rounded-[28px] p-4 md:p-5')}>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3A86FF]/20 bg-[#3A86FF]/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#3A86FF]">
            <RefreshCw size={12} />
            Atualiza\u00e7\u00e3o beta dispon\u00edvel
          </div>
          <div>
            <h3 className="text-lg font-black text-dk dark:text-white">
              {manifest.title || `Nova build ${manifest.version}`}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-gr dark:text-white/60">{summary}</p>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gr/70 dark:text-white/35">
            \u00daltima checagem: {formatCheckedAt(checkedAt)}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
          <button
            type="button"
            onClick={() => void openUpdate()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] px-4 py-3 text-xs font-black uppercase tracking-[0.16em] text-white shadow-[0_12px_30px_rgba(58,134,255,0.24)] transition hover:opacity-95"
          >
            Atualizar
            <Download size={15} />
          </button>
          <button
            type="button"
            onClick={onOpenConfig}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-black/10 bg-black/5 px-4 py-3 text-xs font-black uppercase tracking-[0.16em] text-dk transition hover:border-[#3A86FF]/20 hover:bg-[#3A86FF]/5 dark:border-white/10 dark:bg-white/5 dark:text-white"
          >
            Ver detalhes
            <ArrowRight size={15} />
          </button>
          {!manifest.force && (
            <button
              type="button"
              onClick={dismissUpdate}
              className="inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.16em] text-gr transition hover:bg-black/5 hover:text-dk dark:text-white/50 dark:hover:bg-white/5 dark:hover:text-white"
            >
              Agora n\u00e3o
              <X size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}