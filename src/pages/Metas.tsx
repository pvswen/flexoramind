import { localDateKey, daysUntil } from '../utils/dateKey';
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Target, Plus, Edit2, Trash2, TrendingUp, Dumbbell, Brain, Utensils, Moon, Activity,
  CheckCircle2, X, ChevronRight, Flame, Droplets, Footprints, Sparkles
} from 'lucide-react';
import { useAppContext, type Goal } from '../context/AppContext';
import { useBilling } from '../billing/BillingContext';
import { PageHero } from '../components/PageHero';
import { CardGlow } from '../components/CardGlow';
import { cn, glassCardClass, appInteractiveCardClass } from '../lib/utils';
import { pageTransition, panelTransition } from '../lib/motion';
import { triggerHaptic } from '../utils/haptic';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { AppDialog } from '../components/AppDialog';

const CATEGORY_ICONS = {
  physical: Dumbbell,
  mental: Brain,
  nutrition: Utensils,
  sleep: Moon,
  general: Activity,
};

const CATEGORY_COLORS = {
  physical: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
  mental: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
  nutrition: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
  sleep: 'text-slate-500 bg-slate-500/10 border-slate-500/20',
  general: 'text-gd bg-gd/10 border-gd/20',
};

const CATEGORY_LABELS = {
  physical: 'Físico',
  mental: 'Mental',
  nutrition: 'Nutrição',
  sleep: 'Sono',
  general: 'Geral',
};

const TARGET_TYPE_LABELS: Record<string, { label: string; unit: string; icon: typeof Target }> = {
  weight: { label: 'Peso', unit: 'kg', icon: TrendingUp },
  workout_frequency: { label: 'Treinos/semana', unit: 'x', icon: Dumbbell },
  hydration: { label: 'Hidratação', unit: 'ml', icon: Droplets },
  sleep_hours: { label: 'Horas de sono', unit: 'h', icon: Moon },
  meditation: { label: 'Meditação', unit: 'min', icon: Brain },
  steps: { label: 'Passos/dia', unit: '', icon: Footprints },
  custom: { label: 'Personalizado', unit: '', icon: Target },
};

const GOAL_TEMPLATES = [
  { title: 'Perder peso', category: 'physical', targetType: 'weight', targetValue: 5, unit: 'kg', deadlineDays: 90 },
  { title: 'Treinar 3x por semana', category: 'physical', targetType: 'workout_frequency', targetValue: 3, unit: 'x', deadlineDays: 30 },
  { title: 'Beber 2L de água', category: 'nutrition', targetType: 'hydration', targetValue: 2000, unit: 'ml', deadlineDays: 30 },
  { title: 'Dormir 8 horas', category: 'sleep', targetType: 'sleep_hours', targetValue: 8, unit: 'h', deadlineDays: 30 },
  { title: 'Meditar 10 minutos', category: 'mental', targetType: 'meditation', targetValue: 10, unit: 'min', deadlineDays: 21 },
  { title: '10 mil passos por dia', category: 'physical', targetType: 'steps', targetValue: 10000, unit: '', deadlineDays: 30 },
];

export const Metas = React.memo(() => {
  const { state, addGoal, updateGoal, deleteGoal, toggleGoalActive, updateGoalProgress, awardXP } = useAppContext();
  const { entitlements, isPro } = useBilling();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  // Voltar e Esc fecham o modal (B12).
  useModalDismiss(showTemplates, () => setShowTemplates(false));
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const goals = state.goals || [];
  const activeGoals = useMemo(() => goals.filter(g => g.isActive && !g.completedAt), [goals]);
  const completedGoals = useMemo(() => goals.filter(g => g.completedAt), [goals]);
  const inactiveGoals = useMemo(() => goals.filter(g => !g.isActive && !g.completedAt), [goals]);

  const filteredActiveGoals = useMemo(() => {
    if (selectedCategory === 'all') return activeGoals;
    return activeGoals.filter(g => g.category === selectedCategory);
  }, [activeGoals, selectedCategory]);

  const canAddMore = isPro || goals.length < (entitlements?.maxGoals ?? 3);

  const handleAddGoal = (goalData: Omit<Goal, 'id' | 'createdAt'>) => {
    if (!canAddMore) return;
    triggerHaptic('success');
    addGoal(goalData);
    setShowAddModal(false);
    setShowTemplates(false);
  };

  const handleUpdateProgress = (goal: Goal, newValue: number) => {
    triggerHaptic('light');
    updateGoalProgress(goal.id, Math.max(0, newValue));
    // Meta com alvo 0 ou negativo era concluída no primeiro toque e dava +50 XP (B17).
    if (goal.targetValue > 0 && newValue >= goal.targetValue && !goal.completedAt) {
      triggerHaptic('success');
      awardXP(50, 'Meta concluída!', 'mental');
    }
  };

  // Diálogos do app no lugar de confirm() e prompt() do navegador (M9).
  const [goalToDelete, setGoalToDelete] = useState<string | null>(null);
  const [progressGoal, setProgressGoal] = useState<Goal | null>(null);

  const handleDelete = (id: string) => {
    triggerHaptic('light');
    setGoalToDelete(id);
  };

  const progressPercentage = (current: number, target: number) =>
    target > 0 ? Math.min(100, Math.max(0, Math.round((current / target) * 100))) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack"
    >
      <PageHero
        eyebrow="Metas"
        title="Objetivos claros"
        description="Defina metas mensuráveis e acompanhe sua evolução. Complete para ganhar pontos de conquista."
        icon={Target}
        metrics={[
          { icon: Target, label: 'Ativas', value: activeGoals.length, helper: 'em andamento' },
          { icon: CheckCircle2, label: 'Concluídas', value: completedGoals.length, helper: 'este mês' },
          { icon: Sparkles, label: 'Limite', value: isPro ? '∞' : `${goals.length}/${entitlements?.maxGoals ?? 3}`, helper: isPro ? 'plano Pro' : 'plano Free' },
        ]}
        actions={
          canAddMore ? (
            <button
              onClick={() => setShowTemplates(true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-gd px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-gd/25 transition-all hover:opacity-90"
            >
              <Plus size={18} />
              Nova meta
            </button>
          ) : (
            <button
              disabled
              className="inline-flex items-center gap-2 rounded-2xl bg-black/10 px-4 py-2.5 text-sm font-black text-gr dark:text-white/40 cursor-not-allowed"
            >
              Limite atingido
            </button>
          )
        }
      />

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <section className={cn(glassCardClass, 'app-card-lg app-card-default overflow-hidden')}>
          <CardGlow />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="rounded-xl border border-gd/35 bg-gd/12 p-2 text-gd">
                <Flame size={18} />
              </div>
              <div>
                <h2 className="font-serif text-lg font-black text-dk dark:text-white">Metas em andamento</h2>
                <p className="text-xs font-bold text-gr dark:text-white/55">
                  {activeGoals.length} ativa{activeGoals.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            {/* Filtros em pilares temáticos */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none mb-4 -mx-1 px-1">
              {[
                { id: 'all', label: 'Todas' },
                { id: 'physical', label: 'Físico' },
                { id: 'mental', label: 'Mental' },
                { id: 'nutrition', label: 'Nutrição' },
                { id: 'sleep', label: 'Sono' },
                { id: 'general', label: 'Geral' },
              ].map(cat => {
                const isSelected = selectedCategory === cat.id;
                const count = cat.id === 'all' ? activeGoals.length : activeGoals.filter(g => g.category === cat.id).length;
                if (cat.id !== 'all' && count === 0) return null;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setSelectedCategory(cat.id);
                    }}
                    className={cn(
                      'shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all select-none active:scale-95',
                      isSelected
                        ? 'bg-gd text-white shadow-sm shadow-gd/25'
                        : 'bg-black/5 dark:bg-white/5 text-gr dark:text-white/60 hover:bg-black/10 dark:hover:bg-white/10'
                    )}
                  >
                    {cat.label} {count > 0 && <span className="opacity-75 text-xs">({count})</span>}
                  </button>
                );
              })}
            </div>

            {filteredActiveGoals.length === 0 ? (
              <div className="py-6 text-center text-xs text-gr dark:text-white/50">
                Nenhuma meta ativa nesta categoria.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredActiveGoals.map((goal) => {
                const CategoryIcon = CATEGORY_ICONS[goal.category];
                const TargetInfo = TARGET_TYPE_LABELS[goal.targetType];
                const TargetIcon = TargetInfo?.icon || Target;
                const pct = progressPercentage(goal.currentValue, goal.targetValue);
                const isNearComplete = pct >= 80 && pct < 100;

                return (
                  <motion.div
                    key={goal.id}
                    layout
                    className={cn(
                      'relative rounded-2xl border p-4 transition-all',
                      isNearComplete
                        ? 'border-gd/30 bg-gd/[0.05]'
                        : 'border-black/6 bg-black/[0.02] dark:border-white/8 dark:bg-white/[0.03]'
                    )}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', CATEGORY_COLORS[goal.category])}>
                        <CategoryIcon size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-dk dark:text-white truncate">{goal.title}</h3>
                        <p className="text-[12.5px] text-gr dark:text-white/55">
                          {CATEGORY_LABELS[goal.category]} • {TargetInfo?.label}
                        </p>
                        {/* Countdown de prazo — Fase 6.3 */}
                        {goal.deadline && (() => {
                          const daysLeft = daysUntil(goal.deadline);
                          if (daysLeft === null) return null;
                          const urgency = daysLeft <= 0 ? 'text-red-500 bg-red-500/10' : daysLeft <= 3 ? 'text-orange-400 bg-orange-400/10' : daysLeft <= 7 ? 'text-yellow-400 bg-yellow-400/10' : 'text-gd bg-gd/10';
                          return (
                            <span className={cn('inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-black', urgency)}>
                              {daysLeft < 0 ? `Atrasada há ${-daysLeft} ${daysLeft === -1 ? 'dia' : 'dias'}` : daysLeft === 0 ? '🔥 Vence hoje!' : daysLeft === 1 ? '⚡ Amanhã' : `📅 ${daysLeft} dias`}
                            </span>
                          );
                        })()}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingGoal(goal)}
                          aria-label={`Editar meta ${goal.title}`}
                          className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gr dark:text-white/60 hover:text-dk dark:hover:text-white transition-colors active:scale-95 select-none"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(goal.id)}
                          aria-label={`Excluir meta ${goal.title}`}
                          className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gr dark:text-white/60 hover:text-red-500 transition-colors active:scale-95 select-none"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-gd">{pct}%</span>
                        <span className="text-gr dark:text-white/55">
                          {goal.currentValue} / {goal.targetValue} {goal.unit}
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10 relative">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5, ease: 'easeOut' }}
                          className={cn(
                            'h-full rounded-full',
                            pct >= 100
                              ? 'bg-gd'
                              : pct >= 50
                                ? 'bg-linear-to-r from-gd/80 to-gm/80'
                                : 'bg-linear-to-r from-gd/60 to-gm/60'
                          )}
                        />
                        {/* Marcos de 25%, 50%, 75% */}
                        <div className="absolute inset-0 flex justify-between pointer-events-none px-[25%] opacity-30">
                          <div className="w-0.5 h-full bg-white dark:bg-black" />
                          <div className="w-0.5 h-full bg-white dark:bg-black" />
                        </div>
                      </div>
                    </div>

                    {/* Quick Update Buttons */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-black/5 dark:border-white/5">
                      <button
                        onClick={() => handleUpdateProgress(goal, goal.currentValue + 1)}
                        className="flex-1 py-2 rounded-xl bg-gd/10 text-gd text-xs font-bold hover:bg-gd/15 transition-colors"
                      >
                        +1 {goal.unit}
                      </button>
                      {goal.targetValue > 5 && (
                        <button
                          onClick={() => handleUpdateProgress(goal, goal.currentValue + 5)}
                          className="flex-1 py-2 rounded-xl bg-gd/10 text-gd text-xs font-bold hover:bg-gd/15 transition-colors"
                        >
                          +5 {goal.unit}
                        </button>
                      )}
                      <button
                        onClick={() => setProgressGoal(goal)}
                        className="px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-gr dark:text-white/60 text-xs font-bold hover:bg-black/10 transition-colors"
                      >
                        Editar
                      </button>
                    </div>
                  </motion.div>
                );
              })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Empty State */}
      {activeGoals.length === 0 && completedGoals.length === 0 && (
        <section className={cn(glassCardClass, 'app-card-lg app-card-default overflow-hidden text-center')}>          <CardGlow />
          <div className="relative z-10 py-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gd/10 text-gd mx-auto mb-4">
              <Target size={28} />
            </div>
            <h3 className="font-serif text-lg font-black text-dk dark:text-white mb-2">
              Nenhuma meta ainda
            </h3>
            <p className="text-sm text-gr dark:text-white/55 max-w-xs mx-auto mb-4">
              Defina seu primeiro objetivo e comece a trackear sua evolução.
            </p>
            {canAddMore ? (
              <button
                onClick={() => setShowTemplates(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gd px-5 py-3 text-sm font-black text-white shadow-lg shadow-gd/25 transition-all hover:opacity-90"
              >
                <Plus size={16} />
                Criar primeira meta
              </button>
            ) : (
              <p className="text-xs text-gr dark:text-white/40">
                Limite de metas atingido no plano Free.{' '}
                <span className="text-gd font-bold">Atualize para o Pro</span> para metas ilimitadas.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <section className={cn(glassCardClass, 'app-card-lg app-card-default overflow-hidden')}>
          <CardGlow />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-2 text-emerald-500">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <h2 className="font-serif text-lg font-black text-dk dark:text-white">Concluídas</h2>
                <p className="text-xs font-bold text-gr dark:text-white/55">
                  {completedGoals.length} meta{completedGoals.length > 1 ? 's' : ''} alcançada{completedGoals.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {completedGoals.map((goal) => {
                const CategoryIcon = CATEGORY_ICONS[goal.category];
                return (
                  <div
                    key={goal.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.05]"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                      <CategoryIcon size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-dk dark:text-white text-sm line-through opacity-70">
                        {goal.title}
                      </p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">
                        Concluída em {new Date(goal.completedAt!).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(goal.id)}
                      className="p-2 rounded-lg hover:bg-emerald-500/10 text-emerald-600/50 hover:text-emerald-600 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <AppDialog
        open={!!goalToDelete}
        title="Excluir esta meta?"
        message="O progresso registrado nela também será apagado."
        confirmLabel="Excluir"
        destructive
        onConfirm={() => { if (goalToDelete) deleteGoal(goalToDelete); setGoalToDelete(null); }}
        onCancel={() => setGoalToDelete(null)}
      />
      <AppDialog
        open={!!progressGoal}
        title="Atualizar progresso"
        confirmLabel="Salvar"
        input={{
          label: progressGoal ? `Valor atual (${progressGoal.unit})` : 'Valor atual',
          initialValue: String(progressGoal?.currentValue ?? ''),
          validate: (value) => {
            const n = parseFloat(value.replace(',', '.'));
            return Number.isFinite(n) && n >= 0 ? null : 'Digite um número igual ou maior que zero.';
          },
        }}
        onConfirm={(value) => {
          if (progressGoal && value !== undefined) handleUpdateProgress(progressGoal, parseFloat(value.replace(',', '.')));
          setProgressGoal(null);
        }}
        onCancel={() => setProgressGoal(null)}
      />

      {/* Templates Modal */}
      <AnimatePresence>
        {showTemplates && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/55 backdrop-blur-sm z-[200]"
              onClick={() => setShowTemplates(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.95 }}
              transition={panelTransition}
              className="fixed bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto bg-sb z-[210] rounded-t-[32px] p-6"
            >
              <div className="flex justify-center mb-4">
                <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/15" />
              </div>

              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-serif text-xl font-black text-dk dark:text-white">Escolha uma meta</h2>
                  <p className="text-sm text-gr dark:text-white/55">
                    Templates prontos ou crie uma personalizada
                  </p>
                </div>
                <button
                  onClick={() => setShowTemplates(false)}
                  className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gr dark:text-white/60"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {GOAL_TEMPLATES.map((template) => {
                  const CategoryIcon = CATEGORY_ICONS[template.category as keyof typeof CATEGORY_ICONS];
                  const deadline = new Date();
                  deadline.setDate(deadline.getDate() + template.deadlineDays);

                  return (
                    <button
                      key={template.title}
                      onClick={() =>
                        handleAddGoal({
                          title: template.title,
                          category: template.category as Goal['category'],
                          targetType: template.targetType as Goal['targetType'],
                          targetValue: template.targetValue,
                          currentValue: 0,
                          unit: template.unit,
                          deadline: localDateKey(deadline),
                          description: '',
                          remindersEnabled: true,
                          isActive: true,
                        })
                      }
                      className={cn(
                        appInteractiveCardClass,
                        'text-left p-4 rounded-2xl border'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', CATEGORY_COLORS[template.category as keyof typeof CATEGORY_COLORS])}>
                          <CategoryIcon size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-dk dark:text-white text-sm">{template.title}</h3>
                          <p className="text-[12.5px] text-gr dark:text-white/55 mt-0.5">
                            Meta: {template.targetValue} {template.unit} • Prazo: {template.deadlineDays} dias
                          </p>
                        </div>
                        <ChevronRight size={16} className="text-gd shrink-0 mt-1" />
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  setShowTemplates(false);
                  setShowAddModal(true);
                }}
                className="w-full py-4 rounded-2xl border-2 border-dashed border-gd/30 text-gd font-bold hover:bg-gd/5 transition-colors"
              >
                + Criar meta personalizada
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add/Edit Goal Modal */}
      <AnimatePresence>
        {(showAddModal || editingGoal) && (
          <GoalFormModal
            goal={editingGoal}
            onClose={() => {
              setShowAddModal(false);
              setEditingGoal(null);
            }}
            onSave={(data) => {
              if (editingGoal) {
                updateGoal(editingGoal.id, data);
                setEditingGoal(null);
              } else {
                handleAddGoal(data);
              }
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
});

// Goal Form Modal Component
interface GoalFormModalProps {
  goal: Goal | null;
  onClose: () => void;
  onSave: (data: Omit<Goal, 'id' | 'createdAt'>) => void;
}

function GoalFormModal({ goal, onClose, onSave }: GoalFormModalProps) {
  // Voltar e Esc fecham o modal (B12).
  useModalDismiss(true, onClose);
  const [title, setTitle] = useState(goal?.title || '');
  const [category, setCategory] = useState<Goal['category']>(goal?.category || 'physical');
  const [targetType, setTargetType] = useState<Goal['targetType']>(goal?.targetType || 'custom');
  const [targetValue, setTargetValue] = useState(goal?.targetValue?.toString() || '');
  const [unit, setUnit] = useState(goal?.unit || '');
  const [deadline, setDeadline] = useState(goal?.deadline || '');
  const [description, setDescription] = useState(goal?.description || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = parseFloat(targetValue.replace(',', '.'));
    if (!title.trim() || !(parsedTarget > 0)) return;

    onSave({
      title,
      category,
      targetType,
      targetValue: parsedTarget,
      currentValue: goal?.currentValue ?? 0,
      unit,
      deadline: deadline || undefined,
      description: description || undefined,
      remindersEnabled: true,
      isActive: goal?.isActive ?? true,
    });
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/55 backdrop-blur-sm z-[200]"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={panelTransition}
        className="fixed inset-x-4 top-[10vh] max-h-[80vh] overflow-y-auto bg-sb z-[210] rounded-[32px] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-xl font-black text-dk dark:text-white">
            {goal ? 'Editar meta' : 'Nova meta'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gr dark:text-white/60"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold tracking-wider text-gr dark:text-white/55 mb-2">
              Título da meta
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Perder 5kg"
              className="w-full p-3 rounded-xl border-2 border-transparent bg-cr dark:bg-white/5 focus:border-gd outline-none text-sm font-medium"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold tracking-wider text-gr dark:text-white/55 mb-2">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Goal['category'])}
                className="w-full p-3 rounded-xl border-2 border-transparent bg-cr dark:bg-white/5 focus:border-gd outline-none text-sm font-medium"
              >
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold tracking-wider text-gr dark:text-white/55 mb-2">
                Tipo
              </label>
              <select
                value={targetType}
                onChange={(e) => {
                  const type = e.target.value as Goal['targetType'];
                  setTargetType(type);
                  const info = TARGET_TYPE_LABELS[type];
                  if (info?.unit) setUnit(info.unit);
                }}
                className="w-full p-3 rounded-xl border-2 border-transparent bg-cr dark:bg-white/5 focus:border-gd outline-none text-sm font-medium"
              >
                {Object.entries(TARGET_TYPE_LABELS).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold tracking-wider text-gr dark:text-white/55 mb-2">
                Valor alvo
              </label>
              <input
                type="number"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                placeholder="0"
                min="0.01"
                step="any"
                className="w-full p-3 rounded-xl border-2 border-transparent bg-cr dark:bg-white/5 focus:border-gd outline-none text-sm font-medium"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold tracking-wider text-gr dark:text-white/55 mb-2">
                Unidade
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="kg, min, etc"
                className="w-full p-3 rounded-xl border-2 border-transparent bg-cr dark:bg-white/5 focus:border-gd outline-none text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold tracking-wider text-gr dark:text-white/55 mb-2">
              Data limite (opcional)
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full p-3 rounded-xl border-2 border-transparent bg-cr dark:bg-white/5 focus:border-gd outline-none text-sm font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold tracking-wider text-gr dark:text-white/55 mb-2">
              Descrição (opcional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes adicionais sobre sua meta..."
              rows={3}
              className="w-full p-3 rounded-xl border-2 border-transparent bg-cr dark:bg-white/5 focus:border-gd outline-none text-sm font-medium resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-black/5 dark:bg-white/5 text-gr dark:text-white/60 font-bold hover:bg-black/10 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !(parseFloat(targetValue.replace(',', '.')) > 0)}
              className="flex-1 py-3 rounded-xl bg-gd text-white font-bold shadow-lg shadow-gd/25 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {goal ? 'Salvar' : 'Criar meta'}
            </button>
          </div>
        </form>
      </motion.div>
    </>
  );
}
