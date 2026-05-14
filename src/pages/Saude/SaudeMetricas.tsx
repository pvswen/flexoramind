import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../../lib/utils';
import { panelTransition } from '../../lib/motion';
import { CardGlow } from '../../components/CardGlow';
import { History, Plus, ChevronRight } from 'lucide-react';
import type { HealthMetrics } from '../../context/AppContext';

interface SaudeMetricasProps {
  reversedHealthHistory: HealthMetrics[];
  expandedMetric: string | null;
  setExpandedMetric: (v: string | null) => void;
  showMetricModal: boolean;
  setShowMetricModal: (v: boolean) => void;
  editingMetric: HealthMetrics | null;
  setEditingMetric: (v: HealthMetrics | null) => void;
  metricForm: { weight: number; height: number; bodyFat: number; activityLevel: number };
  setMetricForm: (f: any) => void;
  handleSaveMetrics: (existingDate?: string) => void;
  playSound: (s: string) => void;
  state: any;
}

export const SaudeMetricas: React.FC<SaudeMetricasProps> = ({
  reversedHealthHistory,
  expandedMetric,
  setExpandedMetric,
  setShowMetricModal,
  editingMetric,
  setEditingMetric,
  metricForm,
  setMetricForm,
  handleSaveMetrics,
  playSound,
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
        <h3 className="font-serif text-xl font-bold text-dk">Histórico de Métricas</h3>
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

      <div className="grid grid-cols-1 gap-4">
        {reversedHealthHistory.map((m, i) => (
          <div
            key={i}
            onClick={() => setExpandedMetric(expandedMetric === m.date ? null : m.date)}
            className={cn(
              glassCardClass,
              'p-5 flex flex-col gap-4 cursor-pointer hover:bg-white/5 transition-[transform,box-shadow,background-color] duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-gd/10 group'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gp rounded-2xl text-gd">
                  <History size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold text-dk">{new Date(m.date).toLocaleDateString('pt-BR')}</div>
                  <div className="text-[10px] text-gr uppercase">Data da Medição</div>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <div>
                  <div className="text-lg font-black text-dk">{m.weight}kg</div>
                  <div className="text-[10px] text-gr uppercase">Peso</div>
                </div>
                <div>
                  <div className="text-lg font-black text-gd">{m.bmi.toFixed(1)}</div>
                  <div className="text-[10px] text-gr uppercase">IMC</div>
                </div>
                {m.bodyFat && (
                  <div className="hidden sm:block">
                    <div className="text-lg font-black text-gd">{m.bodyFat}%</div>
                    <div className="text-[10px] text-gr uppercase">Gordura</div>
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingMetric(m);
                      setMetricForm({ weight: m.weight, height: m.height, bodyFat: m.bodyFat || 0, activityLevel: m.activityLevel });
                      setShowMetricModal(true);
                    }}
                    className="text-[10px] text-gd font-bold underline hover:text-gd/80"
                  >
                    Editar
                  </button>
                  <ChevronRight
                    size={20}
                    className={cn('text-gl/30 transition-transform duration-300', expandedMetric === m.date && 'rotate-90 text-gd')}
                  />
                </div>
              </div>
            </div>

            <AnimatePresence>
              {expandedMetric === m.date && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 border-t border-gl/10 grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                      <div className="text-xs font-bold text-dk">{m.height}cm</div>
                      <div className="text-[10px] text-gr uppercase">Altura</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-dk">{Math.round(m.bmr)} kcal</div>
                      <div className="text-[10px] text-gr uppercase">Taxa Metabólica (BMR)</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gd">{Math.round(m.tdee)} kcal</div>
                      <div className="text-[10px] text-gr uppercase">Gasto Diário (TDEE)</div>
                    </div>
                    {m.leanMass && (
                      <div>
                        <div className="text-xs font-bold text-blue-500">{m.leanMass.toFixed(1)}kg</div>
                        <div className="text-[10px] text-gr uppercase">Massa Magra</div>
                      </div>
                    )}
                    <div>
                      <div className="text-xs font-bold text-dk">
                        {m.activityLevel === 1.2 ? 'Sedentário' :
                          m.activityLevel === 1.375 ? 'Leve' :
                          m.activityLevel === 1.55 ? 'Moderado' :
                          m.activityLevel === 1.725 ? 'Ativo' : 'Muito Ativo'}
                      </div>
                      <div className="text-[10px] text-gr uppercase">Nível de Atividade</div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        {(!reversedHealthHistory || reversedHealthHistory.length === 0) && (
          <div className="text-center py-12 text-gr">Nenhuma medição registrada ainda.</div>
        )}
      </div>

      {/* Metric Modal */}
      <AnimatePresence>
        {/* Modal rendered from parent via showMetricModal prop — kept in index.tsx */}
      </AnimatePresence>
    </motion.div>
  );
};
