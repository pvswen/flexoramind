import React from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../../lib/utils';
import { panelTransition } from '../../lib/motion';
import { CardGlow } from '../../components/CardGlow';
import {
  Activity,
  Scale,
  TrendingUp,
  Droplets,
  Plus,
  RotateCcw,
  CalendarDays,
  ArrowRight,
  Bell,
  AlertCircle,
  Info,
} from 'lucide-react';

interface BMIInfo {
  label: string;
  color: string;
  risk: string;
}

interface SaudeCheckinProps {
  bmi: number;
  bmiInfo: BMIInfo;
  tdee: number;
  state: any;
  todayCheckin: any;
  today: string;
  playSound: (s: string) => void;
  updateHydration: (date: string, amount: number) => void;
  resetHydration: (date: string) => void;
  updateWeight: (w: number) => void;
  setWeightGoal: (w: number) => void;
  handleToggleHydration: (checked: boolean) => void;
  onEditHydrationGoal: () => void;
  setWeightGoalForm: (form: any) => void;
  setShowWeightGoalModal: (v: boolean) => void;
  latestMetrics: any;
  onOpenAgendaHistory: () => void;
}

export const SaudeCheckin: React.FC<SaudeCheckinProps> = ({
  bmi,
  bmiInfo,
  tdee,
  state,
  todayCheckin,
  today,
  playSound,
  updateHydration,
  resetHydration,
  handleToggleHydration,
  onEditHydrationGoal,
  setWeightGoalForm,
  setShowWeightGoalModal,
  latestMetrics,
  onOpenAgendaHistory,
}) => {
  return (
    <motion.div
      key="overview"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={panelTransition}
      className="space-y-6"
    >
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'IMC', value: bmi.toFixed(1), sub: bmiInfo.label, color: bmiInfo.color, icon: Activity },
          { label: 'Peso', value: `${state.weight}kg`, sub: `Meta: ${state.weightGoal || '--'}kg`, color: 'text-gd', icon: Scale, editable: true },
          {
            label: 'Gordura',
            value: latestMetrics?.bodyFat ? `${latestMetrics.bodyFat}%` : '--',
            sub: 'Percentual',
            color: 'text-gm',
            icon: Activity,
          },
          { label: 'TDEE', value: tdee, sub: 'kcal/dia', color: 'text-gd', icon: TrendingUp },
        ].map((stat, i) => (
          <div key={i} className={cn(glassCardClass, 'p-4 flex flex-col items-center text-center')}>
            <CardGlow />
            <div className="relative z-10 flex flex-col items-center">
              <div className={cn('p-2 rounded-xl bg-gp mb-2', stat.color)}>
                <stat.icon size={18} />
              </div>
              <div className="text-[10px] font-bold text-gr uppercase">{stat.label}</div>
              <div className="text-xl font-serif font-black text-dk">{stat.value}</div>
              <div className={cn('text-[10px] font-bold', stat.color)}>{stat.sub}</div>
              {stat.editable && (
                <button
                  onClick={() => {
                    setWeightGoalForm({ weight: state.weight || 0, weightGoal: state.weightGoal || 0 });
                    setShowWeightGoalModal(true);
                  }}
                  className="mt-1 text-[10px] text-gd font-bold underline"
                >
                  Editar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Hydration Tracker */}
      <div className={cn(glassCardClass, 'p-6 flex flex-col gap-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10')}>
        <CardGlow />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-3xl bg-blue-500/10 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400 shadow-inner">
              <Droplets size={32} />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-dk dark:text-white">Hidratação Diária</h3>
              <div className="flex items-center gap-2">
                <p className="text-sm text-gr dark:text-white/60 font-medium">
                  Meta: {(state.hydrationGoal || state.weight * 0.035).toFixed(1)}L
                </p>
                <button
                  onClick={onEditHydrationGoal}
                  className="text-[10px] text-gd font-bold hover:underline transition-all"
                >
                  Editar Meta
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1 w-full sm:w-auto">
            <div className="text-3xl font-serif font-black text-blue-600 dark:text-blue-400">
              {(todayCheckin.hydration || 0).toFixed(2)}
              <span className="text-sm text-blue-600/60 dark:text-blue-400/60 ml-1">
                / {(state.hydrationGoal || state.weight * 0.035).toFixed(1)}L
              </span>
            </div>
            <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
              {Math.round(
                Math.min(
                  ((todayCheckin.hydration || 0) / (state.hydrationGoal || state.weight * 0.035)) * 100,
                  100
                )
              )}
              % Concluído
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-4 bg-blue-500/10 dark:bg-blue-400/10 rounded-full overflow-hidden relative z-10">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${Math.min(
                ((todayCheckin.hydration || 0) / (state.hydrationGoal || state.weight * 0.035)) * 100,
                100
              )}%`,
            }}
            className="h-full bg-blue-500 dark:bg-blue-400 transition-all duration-500"
          />
        </div>

        {/* Quick Add Buttons */}
        <div className="flex flex-wrap gap-2 justify-center sm:justify-start relative z-10">
          {[
            { label: '200ml', amount: 0.2 },
            { label: '500ml', amount: 0.5 },
            { label: '1L', amount: 1.0 },
          ].map(({ label, amount }) => (
            <button
              key={label}
              onClick={() => { playSound('UI'); updateHydration(today, amount); }}
              className="flex-1 sm:flex-none px-4 py-2 bg-blue-500/10 dark:bg-blue-400/10 hover:bg-blue-500/20 dark:hover:bg-blue-400/20 text-blue-600 dark:text-blue-400 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
            >
              <Plus size={16} /> {label}
            </button>
          ))}
          <button
            onClick={() => { playSound('UI'); resetHydration(today); }}
            className="px-4 py-2 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500 dark:text-red-400 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
          >
            <RotateCcw size={16} /> Zerar
          </button>
        </div>

        {/* History & Reminders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gl/10 relative z-10">
          <div className="rounded-2xl border border-gd/20 bg-gd/8 p-4">
            <h4 className="text-xs font-bold text-gr uppercase mb-2 flex items-center gap-2">
              <CalendarDays size={14} /> Histórico na Agenda
            </h4>
            <p className="text-xs text-gr leading-relaxed">
              Hidratação, peso, sono, humor e energia ficam centralizados na Agenda.
            </p>
            <button
              type="button"
              onClick={onOpenAgendaHistory}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-gd px-4 py-2 text-xs font-black text-white shadow-md shadow-gd/20"
            >
              Abrir Agenda
              <ArrowRight size={14} />
            </button>
          </div>

          <div>
            <h4 className="text-xs font-bold text-gr uppercase mb-3 flex items-center gap-2">
              <Bell size={14} /> Lembretes
            </h4>
            <div className="p-4 rounded-xl bg-blue-500/5 dark:bg-blue-400/5 border border-blue-500/10 dark:border-blue-400/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-dk dark:text-white">Lembrete a cada 2h</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={state.settings?.hydrationReminders ?? false}
                    onChange={(e) => handleToggleHydration(e.target.checked)}
                  />
                  <div className="w-9 h-5 bg-black/10 dark:bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-gd" />
                </label>
              </div>
              <p className="text-xs text-gr dark:text-white/60">
                Receba notificações para beber água durante o dia. (Requer permissão do navegador)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Analysis & Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={cn(glassCardClass, 'p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10')}>
          <h4 className="font-bold text-dk mb-4 flex items-center gap-2">
            <Info size={18} className="text-gm" />
            Interpretação do IMC
          </h4>
          <div className="space-y-4">
            <p className="text-sm text-gr leading-relaxed">
              Seu IMC de <span className="font-bold text-dk">{bmi.toFixed(1)}</span> indica{' '}
              <span className={cn('font-bold', bmiInfo.color)}>{bmiInfo.label}</span>.
            </p>
            <div className="p-4 bg-gm/5 dark:bg-gm/10 rounded-2xl border border-gm/10 dark:border-gm/20">
              <div className="text-xs font-bold text-gm mb-1">Risco de Saúde</div>
              <div className="text-sm text-dk">{bmiInfo.risk}</div>
            </div>
            <p className="text-xs text-gr italic">
              * O IMC não diferencia massa gorda de massa magra. Para atletas, use o percentual de gordura.
            </p>
          </div>
        </div>

        <div className={cn(glassCardClass, 'p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10')}>
          <h4 className="font-bold text-dk mb-4 flex items-center gap-2">
            <AlertCircle size={18} className="text-gd" />
            Alertas e Metas
          </h4>
          <div className="space-y-3">
            {state.weightGoal && (
              <div className="flex justify-between items-center p-3 bg-cr rounded-xl">
                <div className="text-xs font-bold text-gr">Meta de Peso</div>
                <div className="text-sm font-black text-gd">{state.weightGoal} kg</div>
              </div>
            )}
            <div className="flex justify-between items-center p-3 bg-cr rounded-xl">
              <div className="text-xs font-bold text-gr">Hidratação Diária</div>
              <div className="text-sm font-black text-gm">
                {(state.hydrationGoal || state.weight * 0.035).toFixed(1)} L
              </div>
            </div>
            <div className="p-3 bg-gp rounded-xl border border-gl/20">
              <div className="text-[10px] font-bold text-gd uppercase mb-1">Dica Personalizada</div>
              <div className="text-xs text-dk">
                Baseado no seu TDEE, para perda saudável consuma cerca de{' '}
                <span className="font-bold">{tdee - 500} kcal</span> por dia.
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
