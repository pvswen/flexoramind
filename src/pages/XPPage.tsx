import React, { useMemo } from 'react';
import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS, MISSIONS, TOTAL_TASKS } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { motion } from 'motion/react';
import { Calendar, Heart, Book, Droplets, Flame, CheckCircle2, Trophy, Brain, Sparkles, ChevronRight, Smartphone, TrendingUp, Moon, Zap } from 'lucide-react';
import { StrengthXPIcon, SerenityXPIcon } from '../components/Icons';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const XPPage = React.memo(({ setActiveTab }: { setActiveTab: (id: string) => void }) => {
  const { state } = useAppContext();

  const appMode = state.appMode || 'physical';
  const currentXP = appMode === 'physical' ? (state.xpPhysical || 0) : (state.xpMental || 0);
  const xpPhysical = state.xpPhysical || 0;
  const xpMental = state.xpMental || 0;

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const startDate = new Date(state.startDate + 'T00:00:00');
  const diffTime = Math.abs(today.getTime() - startDate.getTime());
  const currentDay = Math.min(daysInMonth, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);

  const dayKey = String(currentDay);
  const dayData = (state.days[dayKey] as DayData) || { tasks: new Array(24).fill(false), completed: false };
  const doneCount = dayData.tasks.filter(Boolean).length;
  const todayPct = Math.round((doneCount / TOTAL_TASKS) * 100);

  const streak = (() => {
    let s = 0;
    for (let d = currentDay; d >= 1; d--) {
      if (state.days[String(d)]?.completed) s++;
      else break;
    }
    return s;
  })();

  const lIdx = (() => {
    for (let i = LEVELS.length - 1; i >= 0; i--) if (currentXP >= LEVELS[i].min) return i;
    return 0;
  })();
  const lv = LEVELS[lIdx];
  const lN = LEVELS[Math.min(lIdx + 1, LEVELS.length - 1)];
  const xpIn = currentXP - lv.min;
  const xpNeed = lN.min - lv.min;
  const xpPct = xpNeed > 0 ? Math.min(100, Math.round((xpIn / xpNeed) * 100)) : 100;

  const getMissionProgress = (m: any) => {
    if (m.id === 'w1') return (Object.values(state.days) as DayData[]).filter(d => d.completed).length;
    if (m.id === 'w2') return (Object.values(state.days) as DayData[]).filter(d => d.mood > 0).length;
    if (m.id === 'w3') return Object.keys(state.diary).length;
    if (m.id === 'w4') {
      let c = 0;
      (Object.values(state.days) as DayData[]).forEach(d => { if (d.tasks && d.tasks[4]) c++; });
      return c;
    }
    return 0;
  };

  const getMissionIcon = (id: string) => {
    switch (id) {
      case 'w1': return <Calendar size={18} />;
      case 'w2': return <Heart size={18} />;
      case 'w3': return <Book size={18} />;
      case 'w4': return <Droplets size={18} />;
      default: return null;
    }
  };



  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="space-y-6 pb-20 px-4 sm:px-6"
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div 
          className={cn("bg-cd rounded-r p-4 shadow-sh border text-center transition-all duration-500 group relative", "border-gl/12")}
        >
          <div className={cn("flex justify-center mb-1", "text-gd")}><Flame size={20} /></div>
          <div className="text-2xl font-serif font-black text-dk">{streak}</div>
          <div className="text-[9px] font-bold text-gr uppercase">Streak</div>
        </div>
        <div 
          className={cn("bg-cd rounded-r p-4 shadow-sh border text-center transition-all duration-500 group relative", "border-gl/12")}
        >
          <div className={cn("flex justify-center mb-1", "text-gm")}><CheckCircle2 size={20} /></div>
          <div className="text-2xl font-serif font-black text-dk">{todayPct}%</div>
          <div className="text-[9px] font-bold text-gr uppercase">Hoje</div>
        </div>
        {appMode === 'physical' ? (
          <div className={cn("bg-cd rounded-r p-4 shadow-sh border text-center transition-all duration-500 relative", "border-gl/12")}>
            <div className={cn("flex justify-center mb-1", "text-gd")}><StrengthXPIcon size={20} /></div>
            <div className="text-2xl font-serif font-black text-dk">{xpPhysical}</div>
            <div className="text-[9px] font-bold text-gr uppercase">XP Força</div>
          </div>
        ) : (
          <div className={cn("bg-cd rounded-r p-4 shadow-sh border text-center transition-all duration-500 relative", "border-gl/12")}>
            <div className={cn("flex justify-center mb-1", "text-gd")}><SerenityXPIcon size={20} /></div>
            <div className="text-2xl font-serif font-black text-dk">{xpMental}</div>
            <div className="text-[9px] font-bold text-gr uppercase">XP Paz</div>
          </div>
        )}
        <div className={cn("bg-cd rounded-r p-4 shadow-sh border text-center transition-all duration-500 relative", "border-gl/12")}>
          <div className={cn("flex justify-center mb-1", "text-gd")}><Sparkles size={20} /></div>
          <div className="text-2xl font-serif font-black text-dk">{state.xp || 0}</div>
          <div className="text-[9px] font-bold text-gr uppercase">XP Total</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_2fr] gap-[18px]">
        <div className={cn("bg-cd rounded-r p-[22px] shadow-sh border transition-all duration-500", "border-gl/12")}>
          <div className={cn("text-[10px] font-bold tracking-[2.5px] uppercase mb-3.5", "text-gm")}>✦ Seu Nível</div>
          <div className="text-center py-3.5">
            <div className="flex justify-center mb-2 text-gd">
              {React.cloneElement(lv.icon as React.ReactElement, { size: 52 })}
            </div>
            <div className={cn("font-serif text-[22px] font-black mb-1", "text-gd")}>{lv.name}</div>
            <div className="text-xs text-gr mb-3.5">{lv.desc}</div>
            <div className="font-serif text-[48px] font-black text-dk leading-none">{currentXP}</div>
            <div className="text-[11px] text-grl mt-1 font-bold tracking-[1px] uppercase">
              Pontos de {appMode === 'physical' ? 'Força' : 'Paz'}
            </div>
          </div>
          <div className="mt-2 text-center text-xs font-semibold text-gr dark:text-white/60">
            Faltam <span className="text-gd font-black">{xpNeed - xpIn} XP</span> para o próximo nível
          </div>
          <div className="h-[13px] bg-cd rounded-full overflow-hidden mt-3 shadow-inner">
            <div className={cn("h-full rounded-full transition-all duration-1000", "bg-gradient-to-r from-gd via-gm to-gl")} style={{ width: `${xpPct}%` }} />
          </div>
        </div>

        <div className={cn(glassCardClass, "p-6")}>
          <div className="text-[10px] font-bold tracking-[2.5px] uppercase mb-6 text-gd flex items-center gap-2">
            <Sparkles size={14} /> Roadmap de Evolução
          </div>
          <div className="relative space-y-6 before:absolute before:inset-0 before:ml-[1.25rem] before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-gd/50 before:via-gd/20 before:to-transparent dark:before:from-gd/30 dark:before:via-gd/10 text-dk dark:text-white">
            {LEVELS.map((l, i) => {
              const isPast = i < lIdx;
              const isCurrent = i === lIdx;
              const isFuture = i > lIdx;
              
              return (
                <div 
                  key={i} 
                  className={cn(
                    "relative flex items-center gap-4 transition-all duration-300",
                    isFuture && "opacity-50 grayscale pt-2"
                  )}
                >
                  {/* Timeline Node */}
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 transition-all border-[3px]",
                    isCurrent ? "bg-gd text-white border-white dark:border-sb shadow-[0_0_15px_rgba(var(--gd),0.5)] scale-110" : 
                    isPast ? "bg-white dark:bg-sb text-gd border-gd" : 
                    "bg-white/50 dark:bg-white/5 text-gr border-white/20 dark:border-white/10"
                  )}>
                    {React.cloneElement(l.icon as React.ReactElement, { size: isCurrent ? 24 : 20 })}
                  </div>

                  {/* Level Card */}
                  <div className={cn(
                    "flex-1 p-4 rounded-2xl border transition-all",
                    isCurrent 
                      ? "bg-gradient-to-br from-gd/10 to-transparent border-gd/40 shadow-sm" 
                      : "bg-white/40 dark:bg-white/5 border-white/20 dark:border-white/10 hover:border-gd/20"
                  )}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className={cn("text-sm font-black", isCurrent ? "text-gd" : "text-dk dark:text-white")}>{l.name}</span>
                        {isCurrent && (
                          <span className="text-[8px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full bg-gd text-white shadow-sm flex items-center gap-1">
                            VOCÊ ESTÁ AQUI
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-gr dark:text-gray-400 whitespace-nowrap bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-full">
                        {l.min === 0 ? '0' : l.min + '+'} XP
                      </span>
                    </div>
                    <p className="text-[11px] text-gr dark:text-gray-400 leading-relaxed font-medium">{l.desc}</p>
                    
                    {isCurrent && xpNeed > 0 && (
                      <div className="mt-3 mt-4 pt-3 border-t border-gd/10">
                        <div className="flex justify-between text-[9px] font-bold mb-1.5 text-gd uppercase tracking-wider">
                          <span>Progresso para {lN?.name || 'Mestre'}</span>
                          <span>{xpPct}%</span>
                        </div>
                        <div className="h-1.5 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-gd rounded-full transition-all duration-1000" style={{ width: `${xpPct}%` }} />
                        </div>
                        <div className="text-[9px] text-right mt-1.5 text-gr/70 dark:text-white/40 font-medium">Faltam {xpNeed - xpIn} XP</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={cn("bg-cd rounded-r p-[22px] shadow-sh border transition-all duration-500", "border-gl/12")}>
        <div className={cn("text-[10px] font-bold tracking-[2.5px] uppercase mb-6 text-gm flex items-center gap-2")}>
          <TrendingUp size={14} /> ✦ Histórico Semanal
        </div>

        {/* Build last-7-days chart data from dailyCheckins */}
        {(() => {
          const today = new Date();
          const chartData = Array.from({ length: 7 }).map((_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() - (6 - i));
            const key = d.toISOString().split('T')[0];
            const checkin = state.dailyCheckins?.[key] || {};
            const dayLabel = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
            return {
              day: dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1),
              humor: (checkin as any).mood || 0,
              sono: (checkin as any).sleepHours || 0,
              energia: (checkin as any).energy || 0,
            };
          });

          const hasMood = chartData.some(d => d.humor > 0);
          const hasSleep = chartData.some(d => d.sono > 0);

          return (
            <div className="space-y-6">
              {/* Mood Chart */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Heart size={12} className="text-gd" />
                  <span className="text-[10px] font-bold text-gr uppercase tracking-wider">Humor (1-5)</span>
                </div>
                {hasMood ? (
                  <ResponsiveContainer width="100%" height={100}>
                    <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
                      <defs>
                        <linearGradient id="humorGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--theme-gd)" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="var(--theme-gd)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
                      <XAxis dataKey="day" tick={{ fontSize: 9, fill: 'var(--theme-gr)' }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 9, fill: 'var(--theme-gr)' }} />
                      <Tooltip
                        contentStyle={{ background: 'var(--theme-cd)', border: '1px solid var(--theme-gl)', borderRadius: 12, fontSize: 11 }}
                        labelStyle={{ color: 'var(--theme-dk)' }}
                      />
                      <Area type="monotone" dataKey="humor" stroke="var(--theme-gd)" strokeWidth={2} fill="url(#humorGrad)" dot={{ r: 3, fill: 'var(--theme-gd)' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[100px] flex items-center justify-center text-[11px] text-gr italic bg-white/30 dark:bg-white/5 rounded-xl border border-white/20">
                    Registre seu humor no Diário para ver o gráfico
                  </div>
                )}
              </div>

              {/* Sleep Chart */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Moon size={12} className="text-gm" />
                  <span className="text-[10px] font-bold text-gr uppercase tracking-wider">Sono (horas)</span>
                </div>
                {hasSleep ? (
                  <ResponsiveContainer width="100%" height={100}>
                    <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
                      <defs>
                        <linearGradient id="sonoGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--theme-gm)" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="var(--theme-gm)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
                      <XAxis dataKey="day" tick={{ fontSize: 9, fill: 'var(--theme-gr)' }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 12]} tick={{ fontSize: 9, fill: 'var(--theme-gr)' }} />
                      <Tooltip
                        contentStyle={{ background: 'var(--theme-cd)', border: '1px solid var(--theme-gl)', borderRadius: 12, fontSize: 11 }}
                        labelStyle={{ color: 'var(--theme-dk)' }}
                        formatter={(v: any) => [`${v}h`, 'Sono']}
                      />
                      <Area type="monotone" dataKey="sono" stroke="var(--theme-gm)" strokeWidth={2} fill="url(#sonoGrad)" dot={{ r: 3, fill: 'var(--theme-gm)' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[100px] flex items-center justify-center text-[11px] text-gr italic bg-white/30 dark:bg-white/5 rounded-xl border border-white/20">
                    Registre seu sono no Modo Mental para ver o gráfico
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>

      <div className={cn("bg-cd rounded-r p-[22px] shadow-sh border transition-all duration-500", "border-gl/12")}>
        <div className={cn("text-[10px] font-bold tracking-[2.5px] uppercase mb-3.5", "text-gm")}>✦ Checklist de Missões</div>
        <div className="space-y-2.5">
          {MISSIONS.map(m => {
            const prog = getMissionProgress(m);
            const done = prog >= m.target;
            const pct = Math.min(100, Math.round((prog / m.target) * 100));
            return (
              <div key={m.id} className={cn("flex gap-3.5 p-4 rounded-xl border-2 transition-all", done ? "bg-gxp border-gl" : "bg-cd border-cd")}>
                <div className={cn(
                  "w-8 h-8 border-2 rounded-lg flex items-center justify-center shrink-0 transition-all text-xs text-white mt-1",
                  done ? "bg-gd border-gd" : "border-cd"
                )}>
                  {done ? '✓' : getMissionIcon(m.id)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <div className="text-[13.5px] font-bold text-dk">{m.title}</div>
                    <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full", done ? "bg-gd text-white" : "bg-gp text-gd")}>
                      {done ? 'COMPLETA' : `+${m.xp} XP`}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-gr mb-2 leading-tight">{m.desc}</div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-cd rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full transition-all duration-700", "bg-gradient-to-r from-gd to-gl")} style={{ width: `${pct}%` }} />
                    </div>
                    <span className={cn("text-[10.5px] font-bold min-w-[30px] text-right", "text-gm")}>{prog}/{m.target}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
});
