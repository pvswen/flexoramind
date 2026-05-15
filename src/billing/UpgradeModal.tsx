import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Crown, Loader2, Sparkles, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { panelTransition } from '../lib/motion';
import { getFeatureDefinition } from '../features/registry';
import { useBilling } from './BillingContext';

export function UpgradeModal() {
  const { upgradeRequest, closeUpgrade, openCheckout, error } = useBilling();
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);

  if (typeof document === 'undefined') return null;

  const definition = upgradeRequest ? getFeatureDefinition(upgradeRequest.feature) : null;

  const modal = (
    <AnimatePresence>
      {definition && (
        <motion.div
          key="upgrade-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 p-4 backdrop-blur-[14px]"
          onClick={closeUpgrade}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={panelTransition}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-[30px] border border-white/12 bg-white p-6 text-dk shadow-2xl dark:bg-zinc-950 dark:text-white"
          >
            <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-gd/12 via-transparent to-gm/10" />
            <button
              type="button"
              onClick={closeUpgrade}
              aria-label="Fechar"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-gr transition-colors hover:text-dk dark:bg-white/8 dark:hover:text-white"
            >
              <X size={17} />
            </button>

            <div className="relative z-10">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gd text-white shadow-lg shadow-gd/25">
                <Crown size={24} />
              </div>
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-gd/20 bg-gd/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-gd">
                <Sparkles size={12} />
                FlexoraMind Pro
              </p>
              <h2 className="text-2xl font-black tracking-tight">{definition.upsellTitle}</h2>
              <p className="mt-3 text-sm leading-relaxed text-gr dark:text-white/58">{definition.upsellBody}</p>

              <div className="mt-5 space-y-2 rounded-2xl border border-black/6 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.04]">
                {[
                  'Personalização e criações sem limites definidos para o Pro.',
                  'Assinatura controlada pelo backend, sem depender do estado local.',
                  'Modo Crise e recursos básicos continuam gratuitos.',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-gr dark:text-white/60">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {error && (
                <p className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs font-bold text-red-500">
                  {error}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  disabled={isStartingCheckout}
                  onClick={async () => {
                    setIsStartingCheckout(true);
                    await openCheckout();
                    setIsStartingCheckout(false);
                  }}
                  className={cn(
                    'inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gd px-5 py-3 text-sm font-black text-white shadow-lg shadow-gd/25 transition-all hover:bg-gm disabled:cursor-not-allowed disabled:opacity-60',
                  )}
                >
                  {isStartingCheckout ? <Loader2 size={17} className="animate-spin" /> : <Crown size={17} />}
                  Assinar Pro
                </button>
                <button
                  type="button"
                  onClick={closeUpgrade}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl border border-black/8 bg-black/[0.03] px-5 py-3 text-sm font-black text-dk transition-colors hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.07]"
                >
                  Agora não
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
}
