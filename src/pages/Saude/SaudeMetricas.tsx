import React from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../../lib/utils';
import { panelTransition } from '../../lib/motion';
import { CardGlow } from '../../components/CardGlow';
import { ArrowRight, CalendarDays, Plus } from 'lucide-react';
import type { HealthMetrics } from '../../context/AppContext';

interface SaudeMetricasProps {
  setShowMetricModal: (v: boolean) => void;
  setEditingMetric: (v: HealthMetrics | null) => void;
  metricForm: { weight: number; height: number; bodyFat: number; activityLevel: number };
  setMetricForm: (f: any) => void;
  playSound: (s: string) => void;
  onOpenAgendaHistory: () => void;
}

export const SaudeMetricas: React.FC<SaudeMetricasProps> = ({
  setShowMetricModal,
  setEditingMetric,
  metricForm,
  setMetricForm,
  playSound,
  onOpenAgendaHistory,
}) => {
  return (
    <motion.div
      key="metrics"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={panelTransition}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="font-serif text-xl font-bold text-dk">Medições de saúde</h3>
        <button
          onClick={() => {
            playSound('UI');
            setEditingMetric(null);
            setMetricForm({ weight: metricForm.weight, height: metricForm.height, bodyFat: 0, activityLevel: 1.2 });
            setShowMetricModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-gd text-white rounded-xl text-xs font-bold shadow-lg transition-[opacity,transform] duration-300 hover:scale-[1.02]"
        >
          <Plus size={16} />
          Nova Medição
        </button>
      </div>

      <div className={cn(glassCardClass, 'p-5')}>
        <CardGlow />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-gd/20 bg-gd/10 text-gd">
              <CalendarDays size={18} />
            </div>
            <div>
              <h4 className="text-base font-black text-dk">Histórico na Agenda Geral</h4>
              <p className="mt-1 text-xs leading-relaxed text-gr">
                Medições anteriores ficam centralizadas junto dos check-ins de saúde.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAgendaHistory}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-3 text-sm font-black text-white shadow-lg shadow-gd/20 transition hover:opacity-90"
          >
            Abrir Agenda
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Modal rendered from parent via showMetricModal prop - kept in index.tsx */}
    </motion.div>
  );
};
