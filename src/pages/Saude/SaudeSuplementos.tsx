import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../../lib/utils';
import { panelTransition } from '../../lib/motion';
import { CardGlow } from '../../components/CardGlow';
import {
  Sparkles,
  Plus,
  CheckCircle2,
  Circle,
  Clock3,
  Pill,
  CalendarDays,
  PencilLine,
  Trash2,
  AlertTriangle,
  Target,
  FlaskConical,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';
import type { SupplementLog } from '../../context/AppContext';

interface SuppFormState {
  name: string;
  dosage: string;
  time: string;
  frequency: string;
  type: string;
  notes: string;
}

interface SaudeSuplementosProps {
  dailyLogs: SupplementLog[];
  supplementRecommendations: { name: string; reason: string; dose: string }[];
  supplementWeekSummary: { date: Date; logs: SupplementLog[]; allTaken: boolean; someTaken: boolean }[];
  weeklyAdherence: string;
  showSuppModal: boolean;
  setShowSuppModal: (v: boolean) => void;
  editingSupplement: SupplementLog | null;
  setEditingSupplement: (v: SupplementLog | null) => void;
  suppForm: SuppFormState;
  setSuppForm: (f: SuppFormState) => void;
  handleAddSupplement: () => void;
  toggleSupplement: (date: string, id: string) => void;
  deleteSupplement: (date: string, id: string) => void;
  today: string;
  playSound: (s: string) => void;
  showDeleteConfirm: { show: boolean; id: string; name: string } | null;
  setShowDeleteConfirm: (v: { show: boolean; id: string; name: string } | null) => void;
  saveMessage: string | null;
}

const getSupplementMeta = (supplement: SupplementLog) => ({
  frequency: supplement.frequency || 'Diário',
  type: supplement.type || 'Cápsula',
  notes: supplement.notes || '',
});

const getDayStatusClass = (day: { allTaken: boolean; someTaken: boolean }) => {
  if (day.allTaken) return 'bg-gd/20 border-gd/40 text-gd';
  if (day.someTaken) return 'bg-[#3A86FF]/12 border-[#3A86FF]/35 text-[#3A86FF]';
  return 'bg-black/5 dark:bg-white/5 border-white/10 text-gr dark:text-white/50';
};

const formatTodayLabel = (today: string) => {
  const parsed = new Date(`${today}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 'Hoje';
  return parsed.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });
};

export const SaudeSuplementos: React.FC<SaudeSuplementosProps> = ({
  dailyLogs,
  supplementRecommendations,
  supplementWeekSummary,
  weeklyAdherence,
  setShowSuppModal,
  setEditingSupplement,
  suppForm,
  setSuppForm,
  toggleSupplement,
  deleteSupplement,
  today,
  playSound,
  showDeleteConfirm,
  setShowDeleteConfirm,
  saveMessage,
}) => {
  const completedSupplements = useMemo(
    () => dailyLogs.filter((item) => item.taken).length,
    [dailyLogs]
  );

  const totalSupplements = dailyLogs.length;
  const pendingSupplements = Math.max(0, totalSupplements - completedSupplements);
  const dailyCompletion = totalSupplements ? Math.round((completedSupplements / totalSupplements) * 100) : 0;

  const nextPending = useMemo(() => {
    return [...dailyLogs]
      .filter((item) => !item.taken)
      .sort((a, b) => a.time.localeCompare(b.time))[0] || null;
  }, [dailyLogs]);

  const fullDaysInWeek = useMemo(
    () => supplementWeekSummary.filter((item) => item.allTaken).length,
    [supplementWeekSummary]
  );

  const weekProgress = supplementWeekSummary.length
    ? Math.round((fullDaysInWeek / supplementWeekSummary.length) * 100)
    : 0;

  const todayLabel = formatTodayLabel(today);

  return (
    <motion.div
      key="supplements"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={panelTransition}
      className="space-y-5"
    >
      <section className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
        <CardGlow />
        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-gr dark:text-white/55">Saúde e rotina</p>
              <h3 className="font-serif text-xl sm:text-2xl font-black text-dk dark:text-white">Suplementação</h3>
              <p className="text-[11px] text-gr dark:text-white/60 mt-1">Plano de hoje: {todayLabel}</p>
            </div>
            <button
              onClick={() => {
                playSound('UI');
                setEditingSupplement(null);
                setShowSuppModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-gd/40 bg-gd/15 px-4 py-2 text-[11px] font-bold text-gd hover:bg-gd/25 transition-colors"
            >
              <Plus size={14} />
              Adicionar suplemento
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: 'Concluídos',
                value: `${completedSupplements}/${totalSupplements || 0}`,
                detail: `${dailyCompletion}% do plano`,
                icon: Target,
                tone: 'text-gd bg-gd/15 border-gd/30',
              },
              {
                label: 'Pendentes',
                value: `${pendingSupplements}`,
                detail: nextPending ? `Próximo às ${nextPending.time}` : 'Nenhum pendente',
                icon: Clock3,
                tone: 'text-[#3A86FF] bg-[#3A86FF]/12 border-[#3A86FF]/30',
              },
              {
                label: 'Adesão semanal',
                value: weeklyAdherence,
                detail: `${fullDaysInWeek} dias completos`,
                icon: TrendingUp,
                tone: 'text-gm bg-gm/15 border-gm/30',
              },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-gr dark:text-white/55">{stat.label}</p>
                  <div className={cn('rounded-lg border p-2', stat.tone)}>
                    <stat.icon size={13} />
                  </div>
                </div>
                <p className="text-xl font-black text-dk dark:text-white mt-2">{stat.value}</p>
                <p className="text-[10px] text-gr dark:text-white/55 mt-0.5">{stat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_0.95fr] gap-5">
        <section className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6 space-y-4')}>
          <CardGlow />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <h4 className="font-serif text-lg font-black text-dk dark:text-white">Plano do dia</h4>
            <span className="rounded-full border border-white/10 bg-black/5 dark:bg-white/5 px-3 py-1 text-[10px] font-bold text-gr dark:text-white/60 uppercase tracking-[0.16em]">
              {dailyLogs.length} itens
            </span>
          </div>

          <div className="relative z-10 h-2 rounded-full bg-black/8 dark:bg-white/8 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${dailyCompletion}%` }}
              transition={{ duration: 0.35 }}
              className="h-full rounded-full bg-linear-to-r from-gd to-gm"
            />
          </div>

          {dailyLogs.length === 0 ? (
            <div className="relative z-10 rounded-2xl border border-dashed border-gd/35 bg-gd/8 p-6 text-center space-y-3">
              <FlaskConical size={26} className="mx-auto text-gd" />
              <h5 className="text-sm font-black text-dk dark:text-white">Nenhum suplemento no plano de hoje</h5>
              <p className="text-[11px] text-gr dark:text-white/60">Monte seu protocolo com horário, dose e tipo para acompanhar com mais clareza.</p>
              <button
                onClick={() => {
                  playSound('UI');
                  setEditingSupplement(null);
                  setShowSuppModal(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gd px-4 py-2 text-[11px] font-black text-white shadow-lg shadow-gd/30"
              >
                <Plus size={13} />
                Criar primeiro suplemento
              </button>
            </div>
          ) : (
            <div className="relative z-10 space-y-3">
              {dailyLogs.map((supplement) => {
                const meta = getSupplementMeta(supplement);

                return (
                  <article
                    key={supplement.id}
                    className={cn(
                      'rounded-2xl border p-4 transition-all',
                      supplement.taken
                        ? 'bg-gd/10 border-gd/30'
                        : 'bg-black/5 dark:bg-white/5 border-white/10 hover:border-gd/30'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => {
                          playSound('UI');
                          toggleSupplement(today, supplement.id);
                        }}
                        className={cn(
                          'mt-0.5 h-8 w-8 rounded-full border flex items-center justify-center transition-colors shrink-0',
                          supplement.taken
                            ? 'bg-gd border-gd text-white'
                            : 'bg-black/5 dark:bg-white/5 border-white/15 text-gr dark:text-white/55 hover:border-gd/40'
                        )}
                        title={supplement.taken ? 'Marcar como pendente' : 'Marcar como tomado'}
                      >
                        {supplement.taken ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                      </button>

                      <div className="min-w-0 flex-1 space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h5 className="text-sm font-black text-dk dark:text-white">{supplement.name}</h5>
                            <p className="text-[10px] text-gr dark:text-white/55 uppercase tracking-[0.14em] mt-0.5">
                              {meta.type} - {meta.frequency}
                            </p>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                playSound('UI');
                                setEditingSupplement(supplement);
                                setSuppForm({
                                  name: supplement.name,
                                  dosage: supplement.dosage,
                                  time: supplement.time,
                                  frequency: meta.frequency,
                                  type: meta.type,
                                  notes: meta.notes,
                                });
                                setShowSuppModal(true);
                              }}
                              className="rounded-lg border border-white/15 bg-black/5 dark:bg-white/5 p-2 text-gr dark:text-white/65 hover:text-gd transition-colors"
                              title="Editar suplemento"
                            >
                              <PencilLine size={13} />
                            </button>
                            <button
                              onClick={() => {
                                playSound('UI');
                                setShowDeleteConfirm({ show: true, id: supplement.id, name: supplement.name });
                              }}
                              className="rounded-lg border border-white/15 bg-black/5 dark:bg-white/5 p-2 text-gr dark:text-white/65 hover:text-red-500 transition-colors"
                              title="Excluir suplemento"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/6 dark:bg-white/6 px-2.5 py-1 text-[10px] font-bold text-gr dark:text-white/65">
                            <Clock3 size={11} />
                            {supplement.time}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/6 dark:bg-white/6 px-2.5 py-1 text-[10px] font-bold text-gr dark:text-white/65">
                            <Pill size={11} />
                            {supplement.dosage || 'Sem dose'}
                          </span>
                        </div>

                        {meta.notes && (
                          <p className="rounded-xl border border-white/10 bg-black/4 dark:bg-white/4 px-3 py-2 text-[10px] leading-relaxed text-gr dark:text-white/60">
                            {meta.notes}
                          </p>
                        )}

                        {supplement.taken && (
                          <p className="inline-flex items-center gap-1 rounded-full border border-gd/35 bg-gd/12 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-gd">
                            <ShieldCheck size={11} />
                            Concluído hoje
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className={cn(glassCardClass, 'relative overflow-hidden p-5 space-y-3')}>
            <CardGlow />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <h4 className="font-serif text-base font-black text-dk dark:text-white">Sugestões inteligentes</h4>
              <Sparkles size={15} className="text-gd" />
            </div>

            <div className="relative z-10 space-y-2.5">
              {supplementRecommendations.length === 0 ? (
                <p className="text-[11px] text-gr dark:text-white/60">Nenhuma sugestão disponível agora.</p>
              ) : (
                supplementRecommendations.map((recommendation, index) => (
                  <article key={`${recommendation.name}-${index}`} className="rounded-xl border border-white/10 bg-black/5 dark:bg-white/5 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h5 className="text-sm font-black text-dk dark:text-white truncate">{recommendation.name}</h5>
                        <p className="text-[10px] text-gr dark:text-white/60 mt-0.5 leading-relaxed">
                          {recommendation.reason}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          playSound('UI');
                          setEditingSupplement(null);
                          setSuppForm({ ...suppForm, name: recommendation.name, dosage: recommendation.dose });
                          setShowSuppModal(true);
                        }}
                        className="shrink-0 rounded-lg border border-gd/35 bg-gd/12 px-2.5 py-1 text-[10px] font-bold text-gd hover:bg-gd/22 transition-colors"
                      >
                        Usar
                      </button>
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/6 dark:bg-white/6 px-2 py-1 text-[10px] font-bold text-gr dark:text-white/60">
                      <Pill size={10} />
                      {recommendation.dose}
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className={cn(glassCardClass, 'relative overflow-hidden p-5 space-y-3')}>
            <CardGlow />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <h4 className="font-serif text-base font-black text-dk dark:text-white">Resumo dos últimos 7 dias</h4>
              <CalendarDays size={15} className="text-gd" />
            </div>

            <div className="relative z-10 grid grid-cols-7 gap-1.5">
              {supplementWeekSummary.map((item) => (
                <div
                  key={item.date.toISOString()}
                  className={cn(
                    'rounded-xl border p-2 text-center',
                    getDayStatusClass(item)
                  )}
                >
                  <p className="text-[9px] font-black uppercase tracking-[0.08em]">
                    {item.date.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3)}
                  </p>
                  <p className="text-xs font-black mt-1">{item.date.getDate()}</p>
                  <p className="text-[9px] mt-1">{item.logs.length}</p>
                </div>
              ))}
            </div>

            <div className="relative z-10 rounded-xl border border-white/10 bg-black/5 dark:bg-white/5 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">Eficiência da semana</p>
                <span className="text-sm font-black text-gd">{weeklyAdherence}</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-black/8 dark:bg-white/8 overflow-hidden">
                <div
                  className="h-full rounded-full bg-linear-to-r from-gd to-gm"
                  style={{ width: `${weekProgress}%` }}
                />
              </div>
            </div>
          </section>

          <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <CardGlow />
            <div className="relative z-10 flex items-start gap-3">
              <div className="rounded-xl border border-gm/35 bg-gm/15 p-2 text-gm shrink-0">
                <AlertTriangle size={14} />
              </div>
              <div>
                <h5 className="text-sm font-black text-dk dark:text-white">Lembrete rápido</h5>
                <p className="text-[11px] text-gr dark:text-white/60 mt-1 leading-relaxed">
                  Suplemento não substitui refeição. Use como complemento da dieta e ajuste doses com acompanhamento profissional.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <AnimatePresence>
        {saveMessage && (
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            className="fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-2xl border border-white/10 bg-dk px-5 py-3 shadow-2xl"
          >
            <div className="flex items-center gap-2.5 text-white">
              <CheckCircle2 size={15} className="text-gd" />
              <span className="text-[12px] font-bold">{saveMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConfirm?.show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              className={cn(glassCardClass, 'w-full max-w-sm p-5')}
            >
              <div className="flex items-start gap-3">
                <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-2 text-red-500 shrink-0">
                  <Trash2 size={16} />
                </div>
                <div>
                  <h4 className="text-base font-black text-dk dark:text-white">Excluir suplemento</h4>
                  <p className="text-[11px] text-gr dark:text-white/60 mt-1 leading-relaxed">
                    Deseja remover <span className="font-bold text-dk dark:text-white">{showDeleteConfirm.name}</span> da rotina de hoje?
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    playSound('UI');
                    setShowDeleteConfirm(null);
                  }}
                  className="rounded-xl border border-white/15 bg-black/5 dark:bg-white/5 py-2.5 text-[11px] font-bold text-gr dark:text-white/70 hover:border-white/25 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    playSound('SUCCESS');
                    deleteSupplement(today, showDeleteConfirm.id);
                    setShowDeleteConfirm(null);
                  }}
                  className="rounded-xl bg-red-500 py-2.5 text-[11px] font-black text-white shadow-lg shadow-red-500/30 hover:bg-red-600 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

