import React from 'react';
import { Capacitor } from '@capacitor/core';
import { Activity, BarChart3, Flame, Footprints, Lightbulb, Smartphone, Target, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { StepTrackingUnified } from '../components/StepTrackingUnified';
import { CardGlow } from '../components/CardGlow';
import { cn, glassCardClass } from '../lib/utils';
import { useAppContext } from '../context/AppContext';

const DAILY_GOAL = 6000;
const ACTIVE_STREAK_THRESHOLD = 2000;

const CHALLENGES = [
  {
    id: 'start',
    title: 'Passo de Entrada',
    description: 'Meta leve para manter constancia diaria.',
    target: 3000,
  },
  {
    id: 'core',
    title: 'Meta ZenFit',
    description: 'Volume ideal para saude e condicionamento.',
    target: 6000,
  },
  {
    id: 'boost',
    title: 'Desafio Turbo',
    description: 'Para elevar gasto calorico e resistencia.',
    target: 9000,
  },
];

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getWeekData(dailyCheckins?: Record<string, { steps?: number }>) {
  const data: { key: string; label: string; steps: number }[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = toLocalDateKey(date);
    const label = date
      .toLocaleDateString('pt-BR', { weekday: 'short' })
      .replace('.', '')
      .trim();
    const steps = dailyCheckins?.[key]?.steps || 0;
    data.push({ key, label, steps });
  }
  return data;
}

export const Passos = React.memo(() => {
  const { state } = useAppContext();
  const disableTrackingCardMotion = Capacitor.isNativePlatform();

  const todayKey = getTodayKey();
  const todaySteps = state.dailyCheckins?.[todayKey]?.steps || 0;

  const weekData = React.useMemo(() => getWeekData(state.dailyCheckins), [state.dailyCheckins]);
  const weeklyTotal = React.useMemo(() => weekData.reduce((sum, day) => sum + day.steps, 0), [weekData]);
  const weeklyAverage = React.useMemo(() => Math.round(weeklyTotal / weekData.length), [weeklyTotal, weekData.length]);
  const activeDays = React.useMemo(
    () => weekData.filter((day) => day.steps >= ACTIVE_STREAK_THRESHOLD).length,
    [weekData],
  );

  const bestDay = React.useMemo(() => {
    if (weekData.length === 0) return { label: '--', steps: 0 };
    return weekData.reduce((best, day) => (day.steps > best.steps ? day : best), weekData[0]);
  }, [weekData]);

  const streak = React.useMemo(() => {
    let count = 0;
    for (let offset = 0; offset < 60; offset += 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = toLocalDateKey(date);
      const steps = state.dailyCheckins?.[key]?.steps || 0;
      if (steps >= ACTIVE_STREAK_THRESHOLD) {
        count += 1;
      } else {
        break;
      }
    }
    return count;
  }, [state.dailyCheckins]);

  const recommendedTarget = React.useMemo(() => {
    if (weeklyAverage < 2500) return 3000;
    if (weeklyAverage < 5500) return 6000;
    return 9000;
  }, [weeklyAverage]);

  const challengeItems = React.useMemo(
    () =>
      CHALLENGES.map((challenge) => {
        const progress = Math.min(100, Math.round((todaySteps / challenge.target) * 100));
        return {
          ...challenge,
          progress,
          completed: todaySteps >= challenge.target,
          remaining: Math.max(0, challenge.target - todaySteps),
          isRecommended: challenge.target === recommendedTarget,
        };
      }),
    [recommendedTarget, todaySteps],
  );

  const tips = React.useMemo(() => {
    const paceTip =
      todaySteps < 2000
        ? 'Comece com 3 blocos de 8 a 10 minutos ao longo do dia para sair do zero com constancia.'
        : todaySteps < DAILY_GOAL
          ? 'Voce esta no caminho. Uma caminhada leve de 15 a 20 minutos ja aproxima da meta.'
          : 'Excelente ritmo hoje. Mantenha pausas ativas para consolidar consistencia sem sobrecarga.';

    return [
      {
        title: 'Ritmo do dia',
        description: paceTip,
      },
      {
        title: 'Estrategia pratica',
        description: 'Use lembretes a cada 60 minutos para levantar, caminhar e reduzir longos periodos sentado.',
      },
      {
        title: 'Nivel do desafio',
        description: `Com media semanal de ${weeklyAverage.toLocaleString('pt-BR')} passos, sua meta recomendada hoje e ${recommendedTarget.toLocaleString('pt-BR')} passos.`,
      },
    ];
  }, [recommendedTarget, todaySteps, weeklyAverage]);

  return (
    <div className="w-full max-w-5xl mx-auto pb-28 md:pb-10 space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={cn(glassCardClass, 'p-6 relative overflow-hidden')}
      >
        <CardGlow />
        <div className="relative z-10 flex flex-col gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gd/10 text-gd text-xs font-black uppercase tracking-wider w-fit">
            <Footprints size={14} />
            Rastreio dedicado
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-black text-dk">Rastreio de passos em tempo real</h2>
          <p className="text-sm md:text-base text-gr leading-relaxed max-w-3xl">
            Esta pagina e focada no pedometro mobile. Para reduzir falso positivo, o contador ignora movimentos isolados e valida ritmo de caminhada antes de contar.
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cd text-xs font-bold text-gr">
              <Smartphone size={14} />
              Funciona no celular
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cd text-xs font-bold text-gr">
              <Activity size={14} />
              Com filtro anti-movimento aleatorio
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cd text-xs font-bold text-gr">
              <BarChart3 size={14} />
              Insights semanais de passos
            </span>
          </div>
        </div>
      </motion.section>

      {disableTrackingCardMotion ? (
        <section>
          <StepTrackingUnified />
        </section>
      ) : (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05, ease: 'easeOut' }}
        >
          <StepTrackingUnified />
        </motion.section>
      )}

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1, ease: 'easeOut' }}
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        <div className={cn(glassCardClass, 'p-4')}>
          <div className="text-[10px] uppercase tracking-wider font-black text-gr">Hoje</div>
          <div className="text-xl font-serif font-black text-dk">{todaySteps.toLocaleString('pt-BR')}</div>
          <div className="text-xs text-gr">passos</div>
        </div>
        <div className={cn(glassCardClass, 'p-4')}>
          <div className="text-[10px] uppercase tracking-wider font-black text-gr">Semana</div>
          <div className="text-xl font-serif font-black text-dk">{weeklyTotal.toLocaleString('pt-BR')}</div>
          <div className="text-xs text-gr">total</div>
        </div>
        <div className={cn(glassCardClass, 'p-4')}>
          <div className="text-[10px] uppercase tracking-wider font-black text-gr">Media</div>
          <div className="text-xl font-serif font-black text-dk">{weeklyAverage.toLocaleString('pt-BR')}</div>
          <div className="text-xs text-gr">por dia</div>
        </div>
        <div className={cn(glassCardClass, 'p-4')}>
          <div className="text-[10px] uppercase tracking-wider font-black text-gr">Sequencia</div>
          <div className="text-xl font-serif font-black text-dk">{streak}</div>
          <div className="text-xs text-gr">dias ativos</div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.12, ease: 'easeOut' }}
        className="grid grid-cols-1 xl:grid-cols-2 gap-6"
      >
        <div className={cn(glassCardClass, 'p-5 md:p-6')}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg font-bold text-dk flex items-center gap-2">
              <BarChart3 size={18} className="text-gd" />
              Evolucao semanal
            </h3>
            <span className="text-xs font-bold text-gr">{activeDays}/7 dias ativos</span>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekData}>
                <defs>
                  <linearGradient id="stepsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--theme-gd)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--theme-gd)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280' }} />
                <YAxis hide domain={[0, 'dataMax + 1500']} />
                <Tooltip
                  contentStyle={{ borderRadius: '14px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.08)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#1a2010' }}
                  formatter={(value: number) => [`${value.toLocaleString('pt-BR')} passos`, 'Passos']}
                />
                <Area type="monotone" dataKey="steps" stroke="var(--theme-gd)" strokeWidth={3} fillOpacity={1} fill="url(#stepsGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={cn(glassCardClass, 'p-5 md:p-6')}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg font-bold text-dk flex items-center gap-2">
              <Trophy size={18} className="text-gd" />
              Distribuicao por dia
            </h3>
            <span className="text-xs font-bold text-gr">
              melhor: {bestDay.label} ({bestDay.steps.toLocaleString('pt-BR')})
            </span>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280' }} />
                <YAxis hide domain={[0, 'dataMax + 1500']} />
                <Tooltip
                  contentStyle={{ borderRadius: '14px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.08)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#1a2010' }}
                  formatter={(value: number) => [`${value.toLocaleString('pt-BR')} passos`, 'Passos']}
                />
                <Bar dataKey="steps" radius={[8, 8, 0, 0]} fill="var(--theme-gm)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.14, ease: 'easeOut' }}
        className={cn(glassCardClass, 'p-5 md:p-6')}
      >
        <div className="flex items-center gap-2 mb-4">
          <Target size={18} className="text-gd" />
          <h3 className="font-serif text-lg font-bold text-dk">Desafios condizentes com seu ritmo</h3>
        </div>

        <div className="space-y-4">
          {challengeItems.map((challenge) => (
            <div key={challenge.id} className="rounded-2xl border border-gl/10 bg-cd p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-dk">{challenge.title}</h4>
                    {challenge.isRecommended && (
                      <span className="px-2 py-0.5 rounded-md bg-gd/10 text-gd text-[10px] font-black uppercase">Recomendado</span>
                    )}
                    {challenge.completed && (
                      <span className="px-2 py-0.5 rounded-md bg-gm/10 text-gm text-[10px] font-black uppercase">Concluido</span>
                    )}
                  </div>
                  <p className="text-xs text-gr mt-1">{challenge.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-black text-dk">{challenge.target.toLocaleString('pt-BR')}</div>
                  <div className="text-[10px] uppercase font-bold text-gr">passos</div>
                </div>
              </div>

              <div className="mt-3 h-2.5 rounded-full bg-gp overflow-hidden">
                <div
                  className={cn('h-full transition-all duration-500', challenge.completed ? 'bg-gm' : 'bg-gd')}
                  style={{ width: `${challenge.progress}%` }}
                />
              </div>
              <div className="mt-2 text-[11px] text-gr font-medium">
                {challenge.completed
                  ? 'Desafio concluido hoje. Continue para consolidar consistencia.'
                  : `Faltam ${challenge.remaining.toLocaleString('pt-BR')} passos para concluir.`}
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.16, ease: 'easeOut' }}
        className={cn(glassCardClass, 'p-5 md:p-6')}
      >
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb size={18} className="text-gd" />
          <h3 className="font-serif text-lg font-bold text-dk">Dicas praticas para evoluir</h3>
        </div>
        <div className="space-y-3">
          {tips.map((tip, index) => (
            <div key={tip.title} className="p-4 rounded-2xl bg-cd border border-gl/10">
              <div className="flex items-center gap-2 text-sm font-bold text-dk">
                {index === 0 ? <Activity size={15} className="text-gd" /> : index === 1 ? <Flame size={15} className="text-gm" /> : <Target size={15} className="text-[#3A86FF]" />}
                {tip.title}
              </div>
              <p className="text-xs md:text-sm text-gr mt-2 leading-relaxed">{tip.description}</p>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
});
