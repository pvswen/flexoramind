import React, { useState, useEffect, FormEvent, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { createPortal } from 'react-dom';
import {
  Apple, Info, Target, Dumbbell, Zap, Coffee, UtensilsCrossed, Soup,
  Droplets, Utensils, Timer, Play, Square, ChevronDown, ChevronUp,
  ShoppingCart, Plus, Check, Trash2, Flame, Star, Sun, Clock, Leaf, Edit3, X
} from 'lucide-react';
import { cn, glassCardClass } from '../lib/utils';
import { pageTransition, panelTransition } from '../lib/motion';
import { CardGlow } from '../components/CardGlow';
import { PageHero } from '../components/PageHero';
import { useAppContext, CustomMeal } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { MEAL_PLAN } from '../constants';
import { useBilling } from '../billing/BillingContext';
import { triggerHaptic } from '../utils/haptic';
import { ageFromDob } from '../utils/dateKey';
import { cancelTimerAlert, scheduleTimerAlert } from '../services/notificationService';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { AppDialog } from '../components/AppDialog';

// ── Accent tokens ──────────────────────────────────────────────
const accent = {
  text:    'text-gd',
  bg:      'bg-gd',
  bgLt:    'bg-gd/10',
  bgMd:    'bg-gd/20',
  border:  'border-gd/30',
  borderX: 'border-gd/50',
  grad:    'from-gd to-gm',
};

// ── Meal type icons & colors ───────────────────────────────────
const MEAL_META: Record<string, { icon: React.ComponentType<any>; color: string; bg: string }> = {
  'Café da Manhã': { icon: Sun,              color: 'text-amber-500',   bg: 'bg-amber-500/15' },
  'Lanche 1':      { icon: Apple,            color: 'text-green-500',   bg: 'bg-green-500/15' },
  'Almoço':        { icon: UtensilsCrossed,  color: 'text-blue-500',    bg: 'bg-blue-500/15'  },
  'Lanche 2':      { icon: Coffee,           color: 'text-orange-400',  bg: 'bg-orange-400/15'},
  'Jantar':        { icon: Soup,             color: 'text-purple-400',  bg: 'bg-purple-400/15'},
  'Pós-Treino':    { icon: Dumbbell,         color: 'text-red-400',     bg: 'bg-red-400/15'  },
  'Pré-Treino':    { icon: Zap,              color: 'text-yellow-400',  bg: 'bg-yellow-400/15'},
};

const getMealMeta = (type: string) =>
  MEAL_META[type] ?? { icon: Utensils, color: 'text-gd', bg: 'bg-gd/15' };

// ── Section header helper ──────────────────────────────────────
const SectionHeader = ({ icon: Icon, label }: { icon: React.ComponentType<any>; label: string }) => (
  <div className={`text-xs font-bold mb-4 flex items-center gap-2 ${accent.text}`}>
    <Icon size={13} /> ✦ {label}
  </div>
);

// ══════════════════════════════════════════════════════════════
// Fasting Tracker
// ══════════════════════════════════════════════════════════════
interface FastingProtocol {
  id: string; name: string; fastHours: number; eatHours: number; desc: string;
}

const FASTING_PROTOCOLS: FastingProtocol[] = [
  { id: '16-8',  name: '16:8',      fastHours: 16, eatHours: 8,  desc: 'Protocolo clássico — 16h de jejum e 8h de janela alimentar. Amplamente estudado e recomendado.' },
  { id: '18-6',  name: '18:6',      fastHours: 18, eatHours: 6,  desc: 'Protocolo intermediário — 18h em jejum. Acelera a autofagia e queima de gordura.' },
  { id: 'osc',   name: 'Oscilante', fastHours: 14, eatHours: 10, desc: 'Jejum suave e adaptativo — ideal para quem está começando e quer criar o hábito.' },
];

// O jejum fica salvo no aparelho (localStorage): antes ficava na sessão e sumia ao fechar o app (B9).
function readFastingValue(key: string): string | null {
  try {
    const value = localStorage.getItem(key) ?? sessionStorage.getItem(key);
    if (value !== null) sessionStorage.removeItem(key);
    return value;
  } catch { return null; }
}

const FastingTracker = React.memo(function FastingTracker() {
  const { playSound } = useSoundContext();
  const [protocol, setProtocol] = useState<FastingProtocol>(() => {
    try {
      const saved = readFastingValue('fasting_protocol');
      const parsed = saved ? JSON.parse(saved) : null;
      return FASTING_PROTOCOLS.find(p => p.id === parsed?.id) || FASTING_PROTOCOLS[0];
    } catch { return FASTING_PROTOCOLS[0]; }
  });
  const [fastingStart, setFastingStart] = useState<number | null>(() => {
    const saved = Number(readFastingValue('fasting_start'));
    return Number.isFinite(saved) && saved > 0 && saved <= Date.now() ? saved : null;
  });
  const [elapsed, setElapsed] = useState(() =>
    fastingStart ? Math.floor((Date.now() - fastingStart) / 1000) : 0
  );

  useEffect(() => {
    try {
      if (fastingStart) localStorage.setItem('fasting_start', String(fastingStart));
      else localStorage.removeItem('fasting_start');
    } catch { /* modo privado */ }
  }, [fastingStart]);

  useEffect(() => {
    try { localStorage.setItem('fasting_protocol', JSON.stringify(protocol)); } catch { /* modo privado */ }
  }, [protocol]);

  // Aviso no fim do jejum, mesmo com o app fechado (app nativo).
  useEffect(() => {
    if (!fastingStart) { void cancelTimerAlert('fasting'); return; }
    const endsAt = fastingStart + protocol.fastHours * 3600 * 1000;
    if (endsAt > Date.now()) void scheduleTimerAlert('fasting', new Date(endsAt), 'Jejum concluído', `Você completou ${protocol.fastHours} horas de jejum.`);
  }, [fastingStart, protocol.fastHours]);

  useEffect(() => {
    if (!fastingStart) return;
    const update = () => setElapsed(Math.floor((Date.now() - fastingStart) / 1000));
    update();
    const iv = setInterval(update, 1000);
    document.addEventListener('visibilitychange', update);
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', update); };
  }, [fastingStart]);

  const targetSecs   = protocol.fastHours * 3600;
  const progress     = Math.min(elapsed / targetSecs, 1);
  const progressPct  = Math.round(progress * 100);
  const hours        = Math.floor(elapsed / 3600);
  const mins         = Math.floor((elapsed % 3600) / 60);
  const secs         = elapsed % 60;
  const isComplete   = progress >= 1;
  const r            = 66;
  const circumference = 2 * Math.PI * r;

  return (
    <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
      <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${accent.grad}`} />
      <CardGlow />
      <div className="relative z-10">
        <SectionHeader icon={Timer} label="Rastreador de Jejum Intermitente" />
        <p className="text-xs text-gr dark:text-white/60 mb-5 leading-relaxed">
          Selecione um protocolo abaixo e inicie o temporizador. O progresso é calculado em tempo real para te ajudar a manter o controle da sua janela de jejum.
        </p>

        {/* Protocol selector */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {FASTING_PROTOCOLS.map(p => (
            <button
              key={p.id}
              disabled={!!fastingStart && protocol.id !== p.id}
              onClick={() => { if (!fastingStart) { triggerHaptic('light'); playSound('UI'); setProtocol(p); } }}
              className={cn(
                'py-2.5 px-2 rounded-2xl text-xs font-bold border transition-all text-center select-none active:scale-95',
                protocol.id === p.id
                  ? 'bg-gd text-white border-gd shadow-lg shadow-gd/25 scale-[1.02]'
                  : 'bg-black/3 dark:bg-white/3 text-gr dark:text-white/60 border-white/10 hover:border-gd/30',
                fastingStart && protocol.id !== p.id && 'opacity-30 cursor-not-allowed pointer-events-none'
              )}
            >
              <div className="font-black text-sm">{p.name}</div>
              <div className="text-[11px] opacity-70">{p.fastHours}h jejum</div>
            </button>
          ))}
        </div>

        <p className="text-xs text-gr dark:text-white/50 italic mb-6 leading-relaxed">
          {protocol.desc}
        </p>

        {/* Timer + stats */}
        <div className="flex flex-col sm:flex-row items-center gap-8">
          {/* SVG ring */}
          <div className="relative shrink-0">
            <svg width="176" height="176" viewBox="0 0 176 176" className="rotate-[-90deg]">
              <circle cx="88" cy="88" r={r} fill="none" stroke="rgba(128,128,128,0.12)" strokeWidth="12" />
              <circle
                cx="88" cy="88" r={r} fill="none"
                stroke={isComplete ? '#22c55e' : 'url(#fastGrad)'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${circumference * progress} ${circumference}`}
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="fastGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--theme-gd)" />
                  <stop offset="100%" stopColor="var(--theme-gm)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {fastingStart ? (
                <>
                  <span className="text-2xl font-black text-dk dark:text-white tabular-nums tracking-tight">
                    {String(hours).padStart(2,'0')}:{String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
                  </span>
                  <span className="text-[11px] font-bold text-gr dark:text-white/50 tracking-widest mt-1">
                    {isComplete ? '🎉 Meta atingida!' : `Meta: ${protocol.fastHours}h`}
                  </span>
                  <span className={`text-sm font-black mt-1 ${isComplete ? 'text-green-500' : 'text-gd'}`}>{progressPct}%</span>
                </>
              ) : (
                <>
                  <Timer size={30} className="text-gd opacity-40 animate-pulse" />
                  <span className="text-xs text-gr dark:text-white/40 mt-1 font-bold">{protocol.fastHours}h meta</span>
                </>
              )}
            </div>
          </div>

          {/* Side stats + buttons */}
          <div className="flex flex-col gap-3 flex-1 w-full">
            <div className="grid grid-cols-2 gap-3">
              <div className={cn('p-3.5 rounded-2xl border text-center transition-all', fastingStart ? 'bg-gd/10 border-gd/30 shadow-sm' : 'bg-black/3 dark:bg-white/3 border-white/10')}>
                <div className="text-[11px] font-bold text-gr mb-1 tracking-wider">Janela de Jejum</div>
                <div className="text-2xl font-black text-dk dark:text-white">{protocol.fastHours}h</div>
                <div className="text-[11px] text-gr dark:text-white/40 mt-0.5">sem ingestão</div>
              </div>
              <div className={cn('p-3.5 rounded-2xl border text-center transition-all', !fastingStart ? 'bg-gm/10 border-gm/30 shadow-sm' : 'bg-black/3 dark:bg-white/3 border-white/10')}>
                <div className="text-[11px] font-bold text-gr mb-1 tracking-wider">Janela Alimentar</div>
                <div className="text-2xl font-black text-dk dark:text-white">{protocol.eatHours}h</div>
                <div className="text-[11px] text-gr dark:text-white/40 mt-0.5">para comer</div>
              </div>
            </div>

            {!fastingStart ? (
              <button
                onClick={() => { triggerHaptic('success'); playSound('SUCCESS'); setFastingStart(Date.now()); setElapsed(0); }}
                className="flex items-center justify-center gap-2 py-3.5 bg-gd text-white rounded-2xl font-black text-sm shadow-lg shadow-gd/30 hover:shadow-gd/50 transition-all hover:-translate-y-0.5 active:scale-95 select-none"
              >
                <Play size={18} /> Iniciar Jejum
              </button>
            ) : (
              <button
                onClick={() => { triggerHaptic('medium'); playSound('UI'); setFastingStart(null); setElapsed(0); sessionStorage.removeItem('fasting_start'); }}
                className="flex items-center justify-center gap-2 py-3.5 bg-red-500/90 text-white rounded-2xl font-black text-sm shadow-lg hover:opacity-90 transition-all active:scale-95 select-none"
              >
                <Square size={18} /> Encerrar Jejum
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

// ══════════════════════════════════════════════════════════════
// Meal Card
// ══════════════════════════════════════════════════════════════
const MealCard = React.memo(function MealCard({ meal, isSuggestion, onDelete, onEdit }: { meal: any; isSuggestion?: boolean; onDelete?: () => void; onEdit?: () => void; key?: any }) {
  const { playSound } = useSoundContext();
  const [expanded, setExpanded] = useState(false);
  const meta = getMealMeta(meal.type);
  const Icon = meta.icon;

  return (
    <motion.div
      layout
      className={cn(glassCardClass, 'overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-gd/10')}
      onClick={() => { playSound('UI'); setExpanded(e => !e); }}
    >
      <CardGlow />
      <div className="relative z-10 p-4">
        {/* Header row */}
        <div className="flex items-center gap-3">
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', meta.bg)}>
            <Icon size={18} className={meta.color} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <div className={cn('text-[11px] font-bold ', meta.color)}>{meal.type}</div>
              {isSuggestion && (
                <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-gr dark:text-white/40 tracking-tighter">Sugestão</span>
              )}
            </div>
            <div className="text-sm font-bold text-dk dark:text-white line-clamp-2">{meal.name}</div>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className={cn('text-xs font-black px-2 py-0.5 rounded-full', meta.bg, meta.color)}>
              ~{meal.kcal} kcal
            </span>
            <div className="flex items-center gap-1">
              {isSuggestion ? (
                <button 
                  onClick={(e) => { e.stopPropagation(); playSound('UI'); onDelete?.(); }}
                  title="Apagar sugestão"
                  className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              ) : (
                <>
                  <button 
                    onClick={(e) => { e.stopPropagation(); playSound('UI'); onEdit?.(); }}
                    aria-label="Editar refeição"
                    className="p-1.5 rounded-lg hover:bg-gd/10 text-gd transition-colors"
                  >
                    <Edit3 size={13} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); playSound('UI'); onDelete?.(); }}
                    aria-label="Remover refeição"
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </>
              )}
              {/* Só a seta gira; antes os botões de editar e apagar giravam junto (M3). */}
              <ChevronDown size={14} aria-hidden="true" className={cn('text-gr dark:text-white/40 ml-1 transition-transform', expanded && 'rotate-180')} />
            </div>
          </div>
        </div>

        {/* Expanded ingredients */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              {meal.type === 'Almoço' && (
                <div className="mt-3 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400 text-[12.5px] flex items-start gap-2">
                  <Droplets size={14} className="shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">Lembre-se de priorizar a ingestão de água — especialmente após o almoço!</span>
                </div>
              )}
              <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/8">
                <div className="text-[11px] font-bold tracking-wider text-gr dark:text-white/40 mb-2">Ingredientes</div>
                <div className="flex flex-wrap gap-1.5">
                  {meal.ings.map((ing: string, i: number) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-lg font-medium bg-black/4 dark:bg-white/5 text-gr dark:text-white/60 border border-white/10">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
              {(meal.protein || meal.carbs || meal.fat) && (
                <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/8 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-blue-500/5 rounded-xl py-1.5 border border-blue-500/10">
                    <div className="text-[11px] font-bold text-blue-500/60 ">Prot</div>
                    <div className="text-[12.5px] font-black text-blue-500">{meal.protein || 0}g</div>
                  </div>
                  <div className="bg-amber-500/5 rounded-xl py-1.5 border border-amber-500/10">
                    <div className="text-[11px] font-bold text-amber-500/60 ">Carb</div>
                    <div className="text-[12.5px] font-black text-amber-500">{meal.carbs || 0}g</div>
                  </div>
                  <div className="bg-red-500/5 rounded-xl py-1.5 border border-red-500/10">
                    <div className="text-[11px] font-bold text-red-500/60 ">Gord</div>
                    <div className="text-[12.5px] font-black text-red-500">{meal.fat || 0}g</div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
});

// ══════════════════════════════════════════════════════════════
// Shopping List
// ══════════════════════════════════════════════════════════════
const ShoppingList = React.memo(function ShoppingList() {
  const { state, toggleShopping, addShoppingItem, clearShopping } = useAppContext();
  const { playSound } = useSoundContext();
  const [newItem, setNewItem] = useState('');
  const [filterChecked, setFilterChecked] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const allIngredients = useMemo(() => collectShoppingItems(state), [state.customMeals, state.customShoppingItems]);

  const checkedCount = allIngredients.filter(i => state.shopping[i]).length;
  const displayItems = filterChecked ? allIngredients.filter(i => !state.shopping[i]) : allIngredients;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (newItem.trim()) { playSound('UI'); addShoppingItem(newItem.trim()); setNewItem(''); }
  };

  return (
    <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6 flex flex-col h-full')}>
      <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${accent.grad} opacity-70`} />
      <CardGlow />
      <div className="relative z-10 flex flex-col flex-1">
        <SectionHeader icon={ShoppingCart} label="Lista de Compras" />

        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs font-bold text-gr dark:text-white/50 mb-1.5">
            <span>{checkedCount} de {allIngredients.length} comprados</span>
            <span>{Math.round((checkedCount / Math.max(allIngredients.length, 1)) * 100)}%</span>
          </div>
          <div className="h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gd rounded-full"
              animate={{ width: `${(checkedCount / Math.max(allIngredients.length, 1)) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        {/* Add item */}
        <form onSubmit={handleAdd} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newItem}
            onChange={e => setNewItem(e.target.value)}
            placeholder="Adicionar item à lista..."
            className="flex-1 bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl px-3.5 py-2.5 text-xs text-dk dark:text-white focus:outline-none focus:border-gd/50 transition-all"
          />
          <button type="submit" aria-label="Adicionar à lista" className="w-10 h-10 bg-gd text-white rounded-xl font-black flex items-center justify-center shadow-md hover:opacity-90 transition-all shrink-0">
            <Plus size={18} />
          </button>
        </form>

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-3 gap-2">
          <button
            onClick={() => setFilterChecked(f => !f)}
            className={cn('text-xs font-bold px-3 py-1.5 rounded-xl border transition-all', filterChecked ? 'bg-gd/20 border-gd/30 text-gd' : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/50')}
          >
            {filterChecked ? 'Mostrar Todos' : 'Ocultar Comprados'}
          </button>
          <button
            onClick={() => { playSound('UI'); setConfirmClear(true); }}
            className="text-xs font-bold px-3 py-1.5 rounded-xl border border-red-400/30 text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-all flex items-center gap-1.5"
          >
            <Trash2 size={11} /> Limpar tudo
          </button>
        </div>
        {/* "Limpar tudo" agora pede confirmação (M3). */}
        <AppDialog
          open={confirmClear}
          title="Limpar a lista de compras?"
          message="Os itens marcados e os que você adicionou serão removidos."
          confirmLabel="Limpar"
          destructive
          onConfirm={() => { clearShopping(); setConfirmClear(false); }}
          onCancel={() => setConfirmClear(false)}
        />

        {/* Items list */}
        <div className="flex-1 overflow-y-auto space-y-1.5 max-h-[400px] pr-1 scrollbar-hide">
          <AnimatePresence>
            {displayItems.map(ing => {
              const checked = !!state.shopping[ing];
              return (
                <motion.div
                  key={ing}
                  layout
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => { if (!checked) playSound('SUCCESS'); toggleShopping(ing); }}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200',
                    checked ? 'bg-gd/8 border-gd/20 opacity-50' : 'bg-black/2 dark:bg-white/3 border-white/8 hover:border-gd/25 hover:bg-black/4 dark:hover:bg-white/5'
                  )}
                >
                  <div className={cn('w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all', checked ? 'bg-gd border-gd' : 'border-white/30 dark:border-white/20')}>
                    {checked && <Check size={11} className="text-white" />}
                  </div>
                  <span className={cn('text-xs font-medium flex-1', checked ? 'line-through text-gr dark:text-white/30' : 'text-dk dark:text-white')}>
                    {ing}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {displayItems.length === 0 && (
            <div className="text-center py-8 text-gr dark:text-white/30">
              <Check size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-xs font-bold">Lista toda concluída!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

// ══════════════════════════════════════════════════════════════
// Nutritional Goal Banner
// ══════════════════════════════════════════════════════════════
const NutritionalGoal = React.memo(function NutritionalGoal() {
  const { state } = useAppContext();

  const age = useMemo(() => {
    return ageFromDob(state.dob) ?? 25;
  }, [state.dob]);

  const { tdee } = useMemo(() => {
    const h = state.height > 3 ? state.height / 100 : state.height;
    const b = state.gender === 'male'
      ? (10 * state.weight) + (6.25 * (h * 100)) - (5 * age) + 5
      : (10 * state.weight) + (6.25 * (h * 100)) - (5 * age) - 161;
    const t = isNaN(b) ? 0 : Math.round(b * 1.2);
    return { bmr: b, tdee: t };
  }, [state.weight, state.height, state.gender, age]);

  const isLosing  = state.weightGoal && state.weightGoal < state.weight;
  const isGaining = state.weightGoal && state.weightGoal > state.weight;
  const targetKcal = isLosing ? tdee - 500 : isGaining ? tdee + 300 : tdee;

  const goalMeta = isLosing
    ? { label: 'Déficit calórico', desc: 'Foco em perda de gordura corporal com preservação muscular.', color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/25', icon: Flame }
    : isGaining
    ? { label: 'Superávit calórico', desc: 'Foco em ganho de massa muscular com nutrição adequada.', color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/25', icon: Dumbbell }
    : { label: 'Manutenção', desc: 'Equilíbrio nutricional para saúde e bem-estar geral.', color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/25', icon: Star };

  const GoalIcon = goalMeta.icon;

  return (
    <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
      <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${accent.grad}`} />
      <CardGlow />
      <div className="relative z-10">
        <SectionHeader icon={Target} label="Direcionamento Nutricional" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

          {/* Goal */}
          <div className={cn('p-4 rounded-2xl border flex flex-col gap-2', goalMeta.bg, goalMeta.border)}>
            <div className="flex items-center gap-2">
              <GoalIcon size={16} className={goalMeta.color} />
              <span className={cn('text-[11px] font-bold tracking-wider', goalMeta.color)}>{goalMeta.label}</span>
            </div>
            <p className="text-xs text-gr dark:text-white/60 leading-relaxed">{goalMeta.desc}</p>
          </div>

          {/* Kcal target */}
          <div className="p-4 rounded-2xl border bg-gd/8 border-gd/20 flex flex-col gap-1 justify-center">
            <div className="text-[11px] font-bold tracking-wider text-gr dark:text-white/50">Meta Calórica Diária</div>
            <div className="text-2xl font-black text-dk dark:text-white">{targetKcal > 0 ? targetKcal.toLocaleString('pt-BR') : '—'}</div>
            <div className="text-[11px] font-bold text-gd tracking-wider">kcal por dia</div>
          </div>

          {/* Tips */}
          <div className="p-4 rounded-2xl border bg-black/3 dark:bg-white/3 border-white/10 flex flex-col gap-2">
            <div className="flex items-center gap-2 mb-1">
              <Info size={14} className="text-gd" />
              <span className="text-[11px] font-bold tracking-wider text-gd">Dicas Nutricionais</span>
            </div>
            <ul className="text-xs text-gr dark:text-white/60 space-y-1.5">
              <li className="flex items-start gap-1.5"><span className="text-gd font-black mt-0.5">•</span> Priorize proteínas em todas as refeições.</li>
              <li className="flex items-start gap-1.5"><span className="text-gd font-black mt-0.5">•</span> Beba 35ml de água por kg de peso corporal.</li>
              <li className="flex items-start gap-1.5"><span className="text-gd font-black mt-0.5">•</span> Evite ultraprocessados e açúcares refinados.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
});

// ══════════════════════════════════════════════════════════════
// Add Meal Modal/Form
// ══════════════════════════════════════════════════════════════
function AddMealForm({ day, onClose, editMeal }: { day: string; onClose: () => void; editMeal?: CustomMeal }) {
  const { addCustomMeal, updateCustomMeal } = useAppContext();
  const { playSound } = useSoundContext();
  const [type, setType] = useState(editMeal?.type || 'Café da Manhã');
  const [name, setName] = useState(editMeal?.name || '');
  const [kcal, setKcal] = useState(editMeal?.kcal?.toString() || '');
  const [protein, setProtein] = useState(editMeal?.protein?.toString() || '');
  const [carbs, setCarbs] = useState(editMeal?.carbs?.toString() || '');
  const [fat, setFat] = useState(editMeal?.fat?.toString() || '');
  const [ingInput, setIngInput] = useState(editMeal?.ings?.join(', ') || '');
  const [isCustomType, setIsCustomType] = useState(editMeal && !['Café da Manhã', 'Lanche 1', 'Almoço', 'Lanche 2', 'Jantar'].includes(editMeal.type));
  const [customType, setCustomType] = useState(isCustomType ? editMeal?.type || '' : '');

  const MEAL_TYPES = ['Café da Manhã', 'Lanche 1', 'Almoço', 'Lanche 2', 'Jantar', 'Outro'];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    playSound('SUCCESS');
    const finalType = isCustomType ? (customType.trim() || 'Refeição') : type;
    const mealData = {
      type: finalType,
      name: name.trim(),
      kcal: Number(kcal),
      protein: protein ? Number(protein) : undefined,
      carbs: carbs ? Number(carbs) : undefined,
      fat: fat ? Number(fat) : undefined,
      ings: ingInput.split(',').map(i => i.trim()).filter(Boolean)
    };

    if (editMeal) {
      updateCustomMeal(day, { ...mealData, id: editMeal.id });
    } else {
      addCustomMeal(day, mealData);
    }
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        glassCardClass,
        'relative h-full w-full max-h-none max-w-none overflow-y-auto rounded-none border-0 p-5 sm:p-6 pt-[max(1.1rem,env(safe-area-inset-top))] pb-[max(1.1rem,env(safe-area-inset-bottom))]'
      )}
    >
      <button onClick={onClose} className="absolute top-4 right-4 text-gr hover:text-dk dark:hover:text-white">
        <X size={18} />
        <span className="sr-only">Fechar</span>
      </button>

      <div className="mx-auto w-full max-w-3xl">
      <SectionHeader icon={editMeal ? Edit3 : Plus} label={editMeal ? 'Editar Refeição' : `Nova Refeição - ${day}`} />
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gr mb-1.5 tracking-wider">Tipo de Refeição</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MEAL_TYPES.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  if (t === 'Outro') {
                    setIsCustomType(true);
                    setType('Outro');
                  } else {
                    setIsCustomType(false);
                    setType(t);
                  }
                }}
                className={cn(
                  'py-2 px-1 rounded-xl text-xs font-bold border transition-all',
                  (isCustomType ? t === 'Outro' : type === t)
                    ? 'bg-gd/20 border-gd text-gd' 
                    : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60'
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {isCustomType && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <label className="block text-xs font-bold text-gr mb-1.5 tracking-wider">Nome do Tipo (ex: Pós-Treino)</label>
            <input
              type="text"
              value={customType}
              onChange={e => setCustomType(e.target.value)}
              placeholder="Digite o tipo da refeição..."
              className="w-full bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl px-4 py-3 text-sm text-dk dark:text-white focus:outline-none focus:border-gd/50"
            />
          </motion.div>
        )}

        <div>
          <label className="block text-xs font-bold text-gr mb-1.5 tracking-wider">Nome da Refeição</label>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ex: Panqueca de Frango"
            className="w-full bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl px-4 py-3 text-sm text-dk dark:text-white focus:outline-none focus:border-gd/50"
          />
        </div>

        <div className="grid grid-cols-4 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-gr mb-1 tracking-wider text-center">kcal</label>
            <input
              type="number"
              value={kcal}
              onChange={e => setKcal(e.target.value)}
              placeholder="0"
              className="w-full bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl px-2 py-2.5 text-xs text-dk dark:text-white text-center focus:outline-none focus:border-gd/50"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gr mb-1 tracking-wider text-center">Prot (g)</label>
            <input
              type="number"
              value={protein}
              onChange={e => setProtein(e.target.value)}
              placeholder="0"
              className="w-full bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl px-2 py-2.5 text-xs text-dk dark:text-white text-center focus:outline-none border-blue-500/20 focus:border-blue-500/50"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gr mb-1 tracking-wider text-center">Carb (g)</label>
            <input
              type="number"
              value={carbs}
              onChange={e => setCarbs(e.target.value)}
              placeholder="0"
              className="w-full bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl px-2 py-2.5 text-xs text-dk dark:text-white text-center focus:outline-none border-amber-500/20 focus:border-amber-500/50"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gr mb-1 tracking-wider text-center">Gord (g)</label>
            <input
              type="number"
              value={fat}
              onChange={e => setFat(e.target.value)}
              placeholder="0"
              className="w-full bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl px-2 py-2.5 text-xs text-dk dark:text-white text-center focus:outline-none border-red-500/20 focus:border-red-500/50"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gr mb-1.5 tracking-wider">Ingredientes (separados por vírgula)</label>
          <textarea
            value={ingInput}
            onChange={e => setIngInput(e.target.value)}
            placeholder="ovo, aveia, leite..."
            rows={2}
            className="w-full bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl px-4 py-3 text-sm text-dk dark:text-white focus:outline-none focus:border-gd/50 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={!name.trim() || !kcal}
          className="w-full py-4 bg-gd text-white rounded-2xl font-black text-sm shadow-xl shadow-gd/30 hover:opacity-90 transition-all disabled:opacity-50 disabled:grayscale"
        >
          {editMeal ? 'Salvar Alterações' : 'Adicionar Refeição'}
        </button>
      </form>
      </div>
    </motion.div>
  );
}

// ══════════════════════════════════════════════════════════════
// Day Totals overview bar
// ══════════════════════════════════════════════════════════════
/**
 * Itens da lista de compras: sugestões do cardápio, refeições criadas e itens avulsos.
 * O contador do topo e a lista usam a mesma conta (antes cada um contava uma coisa; M3).
 */
function collectShoppingItems(state: { customMeals?: Record<string, Array<{ ings?: string[] }>>; customShoppingItems?: string[] }): string[] {
  return Array.from(new Set([
    ...MEAL_PLAN.flatMap(d => d.meals.flatMap(m => m.ings)),
    ...Object.values(state.customMeals || {}).flatMap(dayMeals => (dayMeals || []).flatMap(m => m.ings || [])),
    ...(state.customShoppingItems || []),
  ])).sort();
}

/** Ordem do dia: as refeições aparecem como uma linha do tempo, do café ao jantar (M3). */
const MEAL_ORDER = ['Café da Manhã', 'Lanche 1', 'Almoço', 'Lanche 2', 'Jantar', 'Outro'];
function mealOrder(type?: string) {
  const index = MEAL_ORDER.indexOf(type || '');
  return index === -1 ? MEAL_ORDER.length : index;
}

const DayTotalsBar = React.memo(function DayTotalsBar({ dayIndex }: { dayIndex: number }) {
  const { state } = useAppContext();
  const dayName = MEAL_PLAN[dayIndex].day;
  // Sugestões escondidas não entram no total do dia (M3).
  const hiddenSet = new Set(state.hiddenSuggestions?.[dayName] || []);
  const staticMeals = MEAL_PLAN[dayIndex].meals.filter(m => !hiddenSet.has(`${m.type}-${m.name}`));
  const customMeals = state.customMeals?.[dayName] || [];
  
  const totalKcal = staticMeals.reduce((s, m) => s + m.kcal, 0) + customMeals.reduce((s, m) => s + m.kcal, 0);
  const totalItems = staticMeals.length + customMeals.length;
  return (
    <div className="flex flex-wrap items-center gap-3 px-1 mb-2">
      <div className="flex items-center gap-1.5 text-xs font-bold text-gr dark:text-white/50">
        <Flame size={11} className="text-orange-400" />
        <span className="text-dk dark:text-white font-black">{totalKcal} kcal</span> total do dia
      </div>
      <div className="h-3 w-px bg-black/10 dark:bg-white/10" />
      <div className="flex items-center gap-1.5 text-xs font-bold text-gr dark:text-white/50">
        <Utensils size={11} className="text-gd" />
        <span className="text-dk dark:text-white font-black">{totalItems}</span> refeições
      </div>
      <div className="h-3 w-px bg-black/10 dark:bg-white/10" />
      <div className="flex items-center gap-1.5 text-xs font-bold text-gr dark:text-white/50">
        <Clock size={11} className="text-blue-400" />
        Cardápio de <span className="text-dk dark:text-white font-black mx-1">{MEAL_PLAN[dayIndex].day}</span>
      </div>
    </div>
  );
});

// ══════════════════════════════════════════════════════════════
// Main Page
// ══════════════════════════════════════════════════════════════
export const Refeicoes = React.memo(() => {
  const { playSound } = useSoundContext();
  const { entitlements, openUpgrade } = useBilling();

  const getInitialDay = React.useCallback(() => {
    // JS Sunday=0 → Mon=0 idx in MEAL_PLAN
    const js = new Date().getDay(); // 0=Sun,1=Mon,...,6=Sat
    // MEAL_PLAN: [0]=Segunda,[1]=Terça,...,[5]=Sábado,[6]=Domingo
    const map = [6, 0, 1, 2, 3, 4, 5]; // js day → meal plan idx
    return map[js];
  }, []);

  const [selectedDay, setSelectedDay] = useState(getInitialDay);
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmClearDay, setConfirmClearDay] = useState(false);
  // Voltar e Esc fecham o modal (B12).
  useModalDismiss(showAddForm, () => setShowAddForm(false));
  const [editingMeal, setEditingMeal] = useState<any>(null);
  const { state, deleteCustomMeal, addCustomMeal, updateState, hideSuggestion } = useAppContext();
  const dayName = MEAL_PLAN[selectedDay].day;

  const currentMeals = useMemo(() => {
    const hiddenSet = new Set(state.hiddenSuggestions?.[dayName] || []);
    const suggestions = MEAL_PLAN[selectedDay].meals
      .map(m => ({ ...m, isSuggestion: true, id: `${m.type}-${m.name}` }))
      .filter(m => !hiddenSet.has(m.id));
    
    const customOnes = (state.customMeals?.[dayName] || []).map(m => ({ ...m, isSuggestion: false }));
    return [...suggestions, ...customOnes]
      .map((meal, index) => ({ meal, index }))
      .sort((a, b) => mealOrder(a.meal.type) - mealOrder(b.meal.type) || a.index - b.index)
      .map(({ meal }) => meal);
  }, [selectedDay, state.customMeals, state.hiddenSuggestions, dayName]);
  const customMealsForDay = state.customMeals?.[dayName] || [];
  const openAddMealForm = React.useCallback(() => {
    playSound('UI');
    setEditingMeal(null);
    if (customMealsForDay.length >= entitlements.maxCustomMealsPerDay) {
      openUpgrade('custom_meals', 'refeicoes');
      return;
    }
    setShowAddForm(true);
  }, [customMealsForDay.length, entitlements.maxCustomMealsPerDay, openUpgrade, playSound]);
  const visibleKcal = currentMeals.reduce((sum, meal) => sum + (Number(meal.kcal) || 0), 0);
  const shoppingSummary = useMemo(() => {
    const allIngredients = collectShoppingItems(state);
    return {
      total: allIngredients.length,
      checked: allIngredients.filter((item) => state.shopping?.[item]).length,
    };
  }, [state.customMeals, state.customShoppingItems, state.shopping]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className="phys-page app-page-spacing app-page-stack"
    >
      <PageHero
        eyebrow="Refeições"
        title="Painel alimentar"
        description="Organize o cardápio semanal, acompanhe o jejum e mantenha sua lista de compras sincronizada."
        icon={UtensilsCrossed}
        metrics={[
          { icon: Clock, label: 'Dia', value: dayName, helper: `${currentMeals.length} refeições visíveis` },
          { icon: Flame, label: 'Calorias', value: visibleKcal, helper: 'kcal no cardápio' },
          { icon: Plus, label: 'Minhas', value: customMealsForDay.length, helper: 'refeições personalizadas' },
          { icon: ShoppingCart, label: 'Compras', value: `${shoppingSummary.checked}/${shoppingSummary.total}`, helper: 'itens marcados' },
        ]}
      />

      {/* Nutritional Goal Banner */}
      <NutritionalGoal />

      {/* Fasting Tracker */}
      <FastingTracker />

      {/* Suggestion Disclaimer */}
      <div className="relative overflow-hidden group">
        <div className="absolute inset-0 bg-linear-to-r from-amber-500/10 to-orange-500/5 backdrop-blur-md rounded-2xl border border-amber-500/20 shadow-lg shadow-amber-500/5" />
        <div className="relative z-10 p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/30 transition-transform duration-300 group-hover:scale-[1.04]">
            <Info size={20} className="text-amber-500" />
          </div>
          <div className="space-y-0.5">
            <h4 className="text-[12.5px] font-black text-amber-500 tracking-widest flex items-center gap-2">
              ✦ Aviso
            </h4>
            <p className="text-[12.5px] text-gr dark:text-white/70 font-medium leading-relaxed">
              As refeições listadas são apenas <span className="text-dk dark:text-white font-bold">sugestões nutricionais</span>. Você tem total liberdade para apagá-las e adicionar as suas próprias refeições personalizadas!
            </p>
          </div>
        </div>
      </div>

      {/* Main split: menu + shopping */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">

        {/* Left: weekly menu */}
        <div className="space-y-4">
          {/* Day selector tabs */}
          <div className={cn(glassCardClass, 'relative overflow-hidden px-4 py-3')}>
            <CardGlow />
            <div className="relative z-10">
              <div className="text-[11px] font-bold text-gr dark:text-white/40 mb-2.5">Selecione o dia da semana</div>
              <div className="flex flex-wrap gap-2">
                {MEAL_PLAN.map((d, i) => (
                  <button
                    key={i}
                    onClick={() => { triggerHaptic('light'); playSound('UI'); setSelectedDay(i); }}
                    className={cn(
                      'px-3.5 py-2 rounded-xl text-[12.5px] font-bold border transition-all duration-200',
                      selectedDay === i
                        ? 'bg-gd text-white border-gd shadow-lg shadow-gd/25 scale-105'
                        : 'bg-black/3 dark:bg-white/3 text-gr dark:text-white/60 border-white/10 hover:border-gd/40'
                    )}
                  >
                    {d.day.substring(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <DayTotalsBar dayIndex={selectedDay} />
            <AppDialog
              open={confirmClearDay}
              title={`Limpar as refeições de ${dayName}?`}
              message="As refeições que você criou para este dia serão removidas."
              confirmLabel="Limpar"
              destructive
              onConfirm={() => {
                playSound('UI');
                updateState({ customMeals: { ...(state.customMeals || {}), [dayName]: [] } });
                setConfirmClearDay(false);
              }}
              onCancel={() => setConfirmClearDay(false)}
            />
            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
              {(state.customMeals?.[dayName]?.length || 0) > 0 && (
                <button
                  onClick={() => setConfirmClearDay(true)}
                  aria-label={`Limpar refeições de ${dayName}`}
                  className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                  title="Limpar minhas refeições"
                >
                  <Trash2 size={16} />
                </button>
              )}
              <button
                onClick={openAddMealForm}
                className="flex items-center gap-2 whitespace-nowrap px-4 py-2 bg-gd/15 border border-gd/30 text-gd rounded-xl text-[12.5px] font-bold hover:bg-gd/25 transition-all shrink-0"
              >
                <Plus size={14} /> Adicionar Refeição
              </button>
            </div>
          </div>

          {showAddForm && typeof document !== 'undefined' && createPortal(
            <div className="fixed inset-0 z-[2999] bg-black/80 backdrop-blur-sm">
              <AddMealForm 
                day={dayName} 
                onClose={() => { setShowAddForm(false); setEditingMeal(null); }} 
                editMeal={editingMeal}
              />
            </div>,
            document.body
          )}

          {/* Meal cards */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDay}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={panelTransition}
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              {currentMeals.map((meal, i) => (
                <MealCard 
                  key={meal.isSuggestion ? `s-${(meal as any).id}` : `c-${(meal as any).id}`} 
                  meal={meal} 
                  isSuggestion={meal.isSuggestion}
                  onDelete={meal.isSuggestion 
                    ? () => hideSuggestion(dayName, (meal as any).id)
                    : () => deleteCustomMeal(dayName, (meal as any).id)
                  }
                  onEdit={!meal.isSuggestion ? () => { setEditingMeal(meal); setShowAddForm(true); } : undefined}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: shopping list */}
        <ShoppingList />
      </div>
    </motion.div>
  );
});
