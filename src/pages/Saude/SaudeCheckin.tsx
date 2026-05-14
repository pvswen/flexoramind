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
  History,
  CheckCircle2,
  Bell,
  AlertCircle,
  Info,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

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
  weightChartData: { date: string; weight: number; bmi?: number }[];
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
}

export const SaudeCheckin: React.FC<SaudeCheckinProps> = ({
  bmi,
  bmiInfo,
  tdee,
  state,
  todayCheckin,
  today,
  weightChartData,
  playSound,
  updateHydration,
  resetHydration,
  handleToggleHydration,
  onEditHydrationGoal,
  setWeightGoalForm,
  setShowWeightGoalModal,
  latestMetrics,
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
            <div className="p-4 rounded-3xl bg-sky-500/10 text-sky-600 shadow-inner">
              <Droplets size={32} />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-dk">Hidratação Diária</h3>
              <div className="flex items-center gap-2">
                <p className="text-sm text-gr font-medium">
                  Meta: {(state.hydrationGoal || state.weight * 0.035).toFixed(1)}L
                </p>
                <button
                  onClick={onEditHydrationGoal}
                  className="text-[10px] text-sky-600 font-bold underline"
                >
                  Editar Meta
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1 w-full sm:w-auto">
            <div className="text-3xl font-serif font-black text-sky-600">
              {(todayCheckin.hydration || 0).toFixed(2)}
              <span className="text-sm text-sky-600/60 ml-1">
                / {(state.hydrationGoal || state.weight * 0.035).toFixed(1)}L
              </span>
            </div>
            <div className="text-xs font-bold text-sky-600">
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
        <div className="w-full h-4 bg-sky-500/10 rounded-full overflow-hidden relative z-10">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${Math.min(
                ((todayCheckin.hydration || 0) / (state.hydrationGoal || state.weight * 0.035)) * 100,
                100
              )}%`,
            }}
            className="h-full bg-sky-500 transition-all duration-500"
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
              className="flex-1 sm:flex-none px-4 py-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
            >
              <Plus size={16} /> {label}
            </button>
          ))}
          <button
            onClick={() => { playSound('UI'); resetHydration(today); }}
            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-500 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
          >
            <RotateCcw size={16} /> Zerar
          </button>
        </div>

        {/* History & Reminders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gl/10 relative z-10">
          <div>
            <h4 className="text-xs font-bold text-gr uppercase mb-3 flex items-center gap-2">
              <History size={14} /> Histórico (7 dias)
            </h4>
            <div className="space-y-2">
              {Array.from({ length: 7 }).map((_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dateStr = d.toISOString().split('T')[0];
                const checkin = state.dailyCheckins?.[dateStr];
                const hyd = checkin?.hydration || 0;
                const goal = state.hydrationGoal || state.weight * 0.035;
                const met = hyd >= goal;
                return (
                  <div key={dateStr} className="flex items-center justify-between p-2 rounded-lg bg-cr text-sm">
                    <span className="text-gr">
                      {d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' })}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-dk">{hyd.toFixed(2)}L</span>
                      {met ? (
                        <CheckCircle2 size={16} className="text-gd" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-gr/30" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-gr uppercase mb-3 flex items-center gap-2">
              <Bell size={14} /> Lembretes
            </h4>
            <div className="p-4 rounded-xl bg-sky-500/5 border border-sky-500/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-dk">Lembrete a cada 2h</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={state.settings?.hydrationReminders ?? false}
                    onChange={(e) => handleToggleHydration(e.target.checked)}
                  />
                  <div className="w-9 h-5 bg-sky-500/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sky-500" />
                </label>
              </div>
              <p className="text-xs text-gr">
                Receba notificações para beber água durante o dia. (Requer permissão do navegador)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Weight Chart */}
      <div className={cn(glassCardClass, 'p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10')}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-serif text-lg font-bold text-dk flex items-center gap-2">
            <TrendingUp size={20} className="text-gd" />
            Evolução de Peso
          </h3>
          <div className="flex items-center gap-1 text-[10px] text-gr">
            <div className="w-2 h-2 rounded-full bg-gd" /> Peso
          </div>
        </div>
        <div className="h-[240px] w-full min-h-[300px] block">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weightChartData}>
              <defs>
                <linearGradient id="colorWeightGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--theme-gd)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--theme-gd)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} />
              <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                labelStyle={{ fontWeight: 'bold', color: '#1a2010' }}
              />
              <Area type="monotone" dataKey="weight" stroke="var(--theme-gd)" strokeWidth={3} fillOpacity={1} fill="url(#colorWeightGrad)" />
            </AreaChart>
          </ResponsiveContainer>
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
