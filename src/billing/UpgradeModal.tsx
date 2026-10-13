import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Crown, Loader2, Sparkles, X, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { panelTransition } from '../lib/motion';
import { getFeatureDefinition } from '../features/registry';
import { useBilling, TEMPORARY_TEST_FULL_ACCESS } from './BillingContext';
import { PlanComparison } from './PlanComparison';
import { useModalDismiss } from '../hooks/useModalDismiss';

export function UpgradeModal() {
  const { upgradeRequest, closeUpgrade, openCheckout, error, isPaymentConfigured } = useBilling();
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);
  // Voltar e Esc fecham o modal (B12).
  useModalDismiss(!TEMPORARY_TEST_FULL_ACCESS && !!upgradeRequest, closeUpgrade);

  if (TEMPORARY_TEST_FULL_ACCESS || typeof document === 'undefined') return null;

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
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[30px] border border-white/12 bg-white p-6 text-dk shadow-2xl dark:bg-zinc-950 dark:text-white"
          >
            <div className="pointer-events-none absolute inset-0 " />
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
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-gd/20 bg-gd/10 px-3 py-1 text-xs font-black text-gd">
                <Sparkles size={12} />
                FlexoraMind Pro
              </p>
              <h2 className="text-2xl font-black tracking-tight">{definition.upsellTitle}</h2>
              <p className="mt-3 text-sm leading-relaxed text-gr dark:text-white/58">{definition.upsellBody}</p>

              <PlanComparison compact showCta={false} className="mt-5" />

              {error && (
                <p className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs font-bold text-red-500">
                  {error}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                {isPaymentConfigured ? (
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
                ) : (
                  <div className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-gd/20 bg-gd/8 px-5 py-3 text-sm font-black text-gd">
                    <Clock size={17} />
                    Assinatura em breve
                  </div>
                )}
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
