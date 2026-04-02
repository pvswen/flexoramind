import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { MEAL_PLAN } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import React, { useState, FormEvent, useEffect } from 'react';
import { Apple, Info, Target, Dumbbell, Zap, Coffee, UtensilsCrossed, Soup, Droplets, Utensils, Timer, Play, Square } from 'lucide-react';

import { motion, AnimatePresence } from 'motion/react';

// ──────────────────────────────────────────────────────────────
// Fasting Tracker Component
// ──────────────────────────────────────────────────────────────

interface FastingProtocol {
  id: string;
  name: string;
  fastHours: number;
  eatHours: number;
  desc: string;
}

const FASTING_PROTOCOLS: FastingProtocol[] = [
  { id: '16-8', name: '16:8', fastHours: 16, eatHours: 8, desc: 'Protocolo clássico — 16h de jejum, 8h de janela alimentar.' },
  { id: '18-6', name: '18:6', fastHours: 18, eatHours: 6, desc: 'Protocolo intermediário — 18h de jejum, 6h de janela alimentar.' },
  { id: 'osc', name: 'Oscilante', fastHours: 14, eatHours: 10, desc: 'Jejum adaptativo suave, ideal para iniciantes.' },
];

function FastingTracker() {
  const { playSound } = useSoundContext();
  const [protocol, setProtocol] = useState<FastingProtocol>(FASTING_PROTOCOLS[0]);
  const [fastingStart, setFastingStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0); // seconds

  useEffect(() => {
    if (!fastingStart) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - fastingStart) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [fastingStart]);

  const targetSecs = protocol.fastHours * 3600;
  const progress = Math.min(elapsed / targetSecs, 1);
  const progressPct = Math.round(progress * 100);

  const hours = Math.floor(elapsed / 3600);
  const mins = Math.floor((elapsed % 3600) / 60);

  const isComplete = progress >= 1;

  const r = 70;
  const circumference = 2 * Math.PI * r;
  const strokeDash = circumference * progress;

  return (
    <div className={cn(glassCardClass, "p-5 sm:p-6")}>
      <CardGlow />
      <div className="relative z-10">
        <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-1 flex items-center gap-2">
          <Timer size={14} />
          Jejum Intermitente
        </h3>
        <p className="text-xs text-gr dark:text-white/60 mb-5">Escolha um protocolo e rastreie seu jejum em tempo real.</p>

        <div className="flex flex-wrap gap-2 mb-4">
          {FASTING_PROTOCOLS.map(p => (
            <button
              key={p.id}
              onClick={() => {
                if (fastingStart) return;
                playSound('UI');
                setProtocol(p);
              }}
              className={cn(
                "px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all",
                protocol.id === p.id
                  ? "bg-gd text-white border-gd shadow-lg shadow-gd/20"
                  : "bg-white/40 dark:bg-white/5 text-gr dark:text-white/60 border-white/20 hover:border-gd/40",
                fastingStart && protocol.id !== p.id && "opacity-40 cursor-not-allowed"
              )}
            >
              {p.name}
            </button>
          ))}
        </div>

        <p className="text-[10px] text-gr dark:text-white/50 italic mb-6">{protocol.desc}</p>

        <div className="flex flex-col sm:flex-row items-center gap-8">
          {/* Ring */}
          <div className="relative shrink-0">
            <svg width="180" height="180" viewBox="0 0 180 180" className="rotate-[-90deg]">
              <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(128,128,128,0.15)" strokeWidth="12" />
              <circle
                cx="90" cy="90" r={r} fill="none"
                stroke={isComplete ? '#22c55e' : 'url(#fastGrad)'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${strokeDash} ${circumference}`}
                className="transition-all duration-500"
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
                  <span className="text-3xl font-serif font-black text-dk dark:text-white tabular-nums">
                    {String(hours).padStart(2, '0')}:{String(mins).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] font-bold text-gr dark:text-white/50 uppercase tracking-widest mt-1">
                    {isComplete ? 'Concluído! 🎉' : `Meta: ${protocol.fastHours}h`}
                  </span>
                  <span className="text-xs font-black text-gd">{progressPct}%</span>
                </>
              ) : (
                <>
                  <Timer size={28} className="text-gd opacity-40" />
                  <span className="text-xs text-gr dark:text-white/40 mt-1 font-bold">{protocol.fastHours}h</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4 flex-1 w-full">
            <div className="grid grid-cols-2 gap-3">
              <div className={cn("p-3 rounded-xl border text-center transition-all", fastingStart ? "bg-gd/10 border-gd/30" : "bg-white/40 dark:bg-white/5 border-white/20")}>
                <div className="text-[9px] font-bold text-gr uppercase mb-1">Janela de Jejum</div>
                <div className="text-xl font-black text-dk dark:text-white">{protocol.fastHours}h</div>
              </div>
              <div className={cn("p-3 rounded-xl border text-center transition-all", !fastingStart ? "bg-gm/10 border-gm/30" : "bg-white/40 dark:bg-white/5 border-white/20")}>
                <div className="text-[9px] font-bold text-gr uppercase mb-1">Janela Alimentar</div>
                <div className="text-xl font-black text-dk dark:text-white">{protocol.eatHours}h</div>
              </div>
            </div>

            {!fastingStart ? (
              <button
                onClick={() => { playSound('SUCCESS'); setFastingStart(Date.now()); setElapsed(0); }}
                className="flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-gd to-gm text-white rounded-2xl font-black text-sm shadow-lg shadow-gd/30 hover:shadow-gd/50 transition-all hover:-translate-y-0.5"
              >
                <Play size={18} /> Iniciar Jejum
              </button>
            ) : (
              <button
                onClick={() => { playSound('UI'); setFastingStart(null); setElapsed(0); }}
                className="flex items-center justify-center gap-2 py-3.5 bg-red-500 text-white rounded-2xl font-black text-sm shadow-lg"
              >
                <Square size={18} /> Encerrar Jejum
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
// Main Refeicoes Component
// ──────────────────────────────────────────────────────────────

export const Refeicoes = React.memo(() => {
  const { state, toggleShopping, addShoppingItem, clearShopping } = useAppContext();
  const { playSound } = useSoundContext();
  
  const getInitialDay = React.useCallback(() => {
    const day = new Date().getDay();
    return (day + 6) % 7;
  }, []);

  const [selectedDay, setSelectedDay] = useState(getInitialDay());
  const [newItem, setNewItem] = useState('');

  const age = React.useMemo(() => {
    const birthDate = new Date(state.dob);
    const today = new Date();
    let a = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) a--;
    return a;
  }, [state.dob]);

  const { bmr, tdee } = React.useMemo(() => {
    const h = state.height > 3 ? state.height / 100 : state.height;
    const b = state.gender === 'male' 
      ? (10 * state.weight) + (6.25 * (h * 100)) - (5 * age) + 5
      : (10 * state.weight) + (6.25 * (h * 100)) - (5 * age) - 161;
    const t = isNaN(b) ? 0 : Math.round(b * 1.2);
    return { bmr: b, tdee: t };
  }, [state.weight, state.height, state.gender, age]);

  const isLosing = React.useMemo(() => state.weightGoal && state.weightGoal < state.weight, [state.weightGoal, state.weight]);
  const isGaining = React.useMemo(() => state.weightGoal && state.weightGoal > state.weight, [state.weightGoal, state.weight]);

  const allIngredients = React.useMemo(() => Array.from(new Set([
    ...MEAL_PLAN.flatMap(d => d.meals.flatMap(m => m.ings)),
    ...(state.customShoppingItems || [])
  ])).sort(), [state.customShoppingItems]);

  const handleAddItem = React.useCallback((e: FormEvent) => {
    e.preventDefault();
    if (newItem.trim()) {
      playSound('UI');
      addShoppingItem(newItem.trim());
      setNewItem('');
    }
  }, [newItem, playSound, addShoppingItem]);

  return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.15 }}
        className="phys-page space-y-6"
      >

      {/* Fasting Tracker */}
      <FastingTracker />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Direcionamento Alimentar */}
          <div className={cn(glassCardClass, "p-6")}>
            <CardGlow />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="text-[10px] font-bold tracking-[2.5px] uppercase flex items-center gap-2 text-gd">
                  <Apple size={14} /> ✦ Direcionamento Alimentar
                </div>
                <div className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gd/20 text-gd">
                  Foco de Hoje: {MEAL_PLAN[getInitialDay()].day}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border bg-white/40 dark:bg-white/5 border-white/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Target size={16} className="text-gd" />
                    <p className="text-xs font-bold text-dk dark:text-white uppercase">Sua Meta</p>
                  </div>
                  <p className="text-sm text-gr dark:text-gray-400">
                    {isLosing ? 'Foco em déficit calórico para perda de gordura.' : isGaining ? 'Foco em superávit calórico para ganho de massa.' : 'Manutenção de peso e saúde geral.'}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-lg font-black text-dk dark:text-white">{isLosing ? tdee - 500 : isGaining ? tdee + 300 : tdee}</span>
                    <span className="text-[10px] font-bold text-gr dark:text-gray-400 uppercase">kcal/dia recomendadas</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl border bg-white/40 dark:bg-white/5 border-white/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Info size={16} className="text-gd" />
                    <p className="text-xs font-bold text-dk dark:text-white uppercase">Dica Nutricional</p>
                  </div>
                  <ul className="text-xs text-gr dark:text-gray-400 space-y-1 list-disc list-inside">
                    <li>Priorize proteínas em todas as refeições.</li>
                    <li>Beba pelo menos 35ml de água por kg de peso.</li>
                    <li>Evite ultraprocessados e açúcares refinados.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pb-2">
            {MEAL_PLAN.map((d, i) => (
              <button 
                key={i}
                onClick={() => { playSound('UI'); setSelectedDay(i); }}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                  selectedDay === i 
                    ? "bg-gd text-white border-gd shadow-lg shadow-gd/20"
                    : "bg-white/40 dark:bg-white/5 text-gr dark:text-gray-400 border-white/20 hover:border-gd/50"
                )}
              >
                {d.day.substring(0, 3)}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={selectedDay}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {MEAL_PLAN[selectedDay].meals.map((m, i) => {
                const icons: Record<string, React.ReactNode> = {
                  'Café da Manhã': <Coffee size={16} />,
                  'Almoço': <UtensilsCrossed size={16} />,
                  'Lanche': <Apple size={16} />,
                  'Jantar': <Soup size={16} />,
                  'Pós-Treino': <Dumbbell size={16} />,
                  'Pré-Treino': <Zap size={16} />
                };
                return (
                  <div 
                    key={i} 
                    onClick={() => playSound('UI')}
                    className={cn(glassCardClass, "p-5 group flex flex-col h-full cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10")}
                  >
                    <CardGlow />
                    <div className="relative z-10 flex flex-col h-full">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl shadow-sm bg-gd/20 text-gd">
                          {icons[m.type] || <Utensils size={16} />}
                        </div>
                        <div>
                          <span className="text-[9.5px] font-bold tracking-[2px] uppercase text-gd">{m.type}</span>
                          <div className="text-sm font-bold text-dk dark:text-white group-hover:text-gd transition-colors">{m.name}</div>
                        </div>
                        <span className="ml-auto text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-gd/20 text-gd">~{m.kcal} kcal</span>
                      </div>
                      
                      {m.type === 'Almoço' && (
                        <div className="mb-4 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-[11px] flex items-start gap-2">
                          <span className="text-base leading-none"><Droplets size={16} /></span>
                          <span className="font-medium leading-relaxed">
                            <strong className="font-bold">Dica Nutricional:</strong> Lembre-se, a ingestão de água deve ser priorizada, especialmente após o almoço!
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5 mt-auto pt-3 border-t border-white/10">
                        {m.ings.map((ing, ii) => (
                          <span key={ii} className="text-[10.5px] px-2 py-1 rounded-md font-medium border transition-colors bg-white/40 dark:bg-white/5 text-gr dark:text-gray-400 border-transparent hover:border-gd/20">{ing}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={cn(glassCardClass, "p-6 flex flex-col")}>
          <CardGlow />
          <div className="relative z-10 flex flex-col h-full">
            <div className="text-[10px] font-bold tracking-[2.5px] uppercase mb-3.5 text-gd">✦ Lista de Compras</div>
            
            <form onSubmit={handleAddItem} className="mb-4 flex gap-2">
              <input 
                type="text" 
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                placeholder="Adicionar item..."
                className="flex-1 bg-white/40 dark:bg-white/5 border rounded-lg px-3 py-2 text-xs text-dk dark:text-white focus:outline-none transition-all border-white/20 focus:border-gd/50"
              />
              <button 
                type="submit"
                className="text-white px-3 py-2 rounded-lg text-xs font-bold transition-colors bg-gd hover:bg-gm"
              >
                +
              </button>
            </form>

            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-gr dark:text-gray-400">{allIngredients.length} ingredientes</span>
              <button 
                onClick={() => { playSound('UI'); clearShopping(); }}
                className="text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all bg-gd/20 text-gd hover:bg-gd hover:text-white"
              >
                Limpar ✓
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1.5 max-h-[520px] pr-1 scrollbar-hide">
              {allIngredients.map(ing => (
                <div 
                  key={ing}
                  onClick={() => {
                    if (!state.shopping[ing]) playSound('SUCCESS');
                    toggleShopping(ing);
                  }}
                  className={cn(
                    "flex items-center gap-2.5 p-2.5 rounded-xl border-2 cursor-pointer transition-all",
                    state.shopping[ing] 
                      ? "opacity-45 bg-gd/20 border-gd/30" 
                      : "bg-white/40 dark:bg-white/5 border-transparent hover:border-gd/30 hover:bg-white/50 dark:hover:bg-white/10"
                  )}
                >
                  <div className={cn(
                    "w-[19px] h-[19px] border-2 rounded-md flex items-center justify-center shrink-0 transition-all text-[10px] text-white",
                    state.shopping[ing] ? "bg-gd border-gd" : "border-white/30"
                  )}>
                    {state.shopping[ing] && '✓'}
                  </div>
                  <span className={cn(
                    "text-[12.5px] font-medium",
                    state.shopping[ing] ? "line-through text-gr dark:text-gray-500" : "text-dk dark:text-white"
                  )}>{ing}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
});
