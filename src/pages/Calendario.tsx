import { useAppContext, DayData, DiaryEntry } from '../context/AppContext';
import { MOOD_DATA, MOOD_EMOJIS, MODULES, TOTAL_TASKS } from '../constants';
import { WORKOUTS } from './Treinos';
import { CheckinGrid } from '../components/CheckinGrid';
import { useSoundContext } from '../context/SoundContext';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import React, { useState, useEffect } from 'react';
import { Book, Dumbbell, CheckCircle2, Circle, Search, Calendar as CalendarIcon, CheckSquare, Wind, Heart, Clock, Plus, Trash2, Flame, Moon, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SleepTracker } from '../components/SleepTracker';



export const Calendario = React.memo(({ initialSubTab, setActiveTab, setActiveSubTab }: { initialSubTab: string | null, setActiveTab: (tab: string) => void, setActiveSubTab: (tab: string | null) => void }) => {
    const { state, saveDiary, awardXP, updateSettings, addReminder, toggleReminder, deleteReminder, saveCheckin } = useAppContext();
    const isMental = state.appMode === 'mental';
    const { playSound } = useSoundContext();
    const startDate = React.useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);

    const today = React.useMemo(() => new Date(), []);
    const daysInMonth = React.useMemo(() => new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(), [today]);
    const currentDay = today.getDate();

    const [selectedDay, setSelectedDay] = useState<number | null>(currentDay);
    const [showDiaryForm, setShowDiaryForm] = useState(false);
    const [activeSubTab, setActiveSubTabLocal] = useState<'agenda' | 'sleep'>((initialSubTab as any) === 'sleep' ? 'sleep' : 'agenda');

    useEffect(() => {
        if (initialSubTab === 'sleep') {
            setActiveSubTabLocal('sleep');
        } else if (initialSubTab === 'agenda') {
            setActiveSubTabLocal('agenda');
        }
    }, [initialSubTab]);

    const handleSubTabChange = (tab: 'agenda' | 'sleep') => {
        playSound('UI');
        setActiveSubTabLocal(tab);
        setActiveSubTab(tab);
    };

    // Diary Form State
    const [text, setText] = useState('');
    const [mood, setMood] = useState(0);
    const [energy, setEnergy] = useState(0);
    const [tags, setTags] = useState<string[]>([]);
    const [search, setSearch] = useState('');

    // Reminders State
    const [showAddReminder, setShowAddReminder] = useState(false);
    const [newReminder, setNewReminder] = useState({ time: '08:00', frequency: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'], type: 'Treino Geral' });
    const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>('default');
    const [saveMessage, setSaveMessage] = useState<string | null>(null);

    useEffect(() => {
        if (saveMessage) {
            const timer = setTimeout(() => setSaveMessage(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [saveMessage]);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'Notification' in window) {
            setNotifPermission(Notification.permission);
        } else {
            setNotifPermission('unsupported');
        }
    }, []);

    useEffect(() => {
        if (initialSubTab === 'treinos-personalizados') {
            const element = document.getElementById('treinos-personalizados-card');
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                // Clear subtab after scrolling to avoid re-scrolling
                setTimeout(() => setActiveSubTab(null), 1000);
            }
        }
    }, [initialSubTab, setActiveSubTab]);

    useEffect(() => {
        if (showAddReminder) {
            setNewReminder(prev => ({
                ...prev,
                type: isMental ? 'Meditação' : 'Treino Geral'
            }));
        }
    }, [showAddReminder, isMental]);

    const handleToggleReminder = React.useCallback(async (id: string, currentlyActive: boolean) => {
        if (!currentlyActive && typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission === 'default') {
                const permission = await Notification.requestPermission();
                setNotifPermission(permission);
                if (permission !== 'granted') return;
            } else if (Notification.permission === 'denied') {
                setActiveTab('notificacoes-ajuda');
                return;
            }
        }
        toggleReminder(id);
    }, [setActiveTab, toggleReminder]);

    const wc = React.useMemo(() => text.trim() ? text.trim().split(/\s+/).length : 0, [text]);
    const hasBonus = wc >= 200;

    const handleSaveDiary = React.useCallback(() => {
        if (!text.trim() || !selectedDay) return;
        const isNew = !state.diary[selectedDay];
        saveDiary(selectedDay, {
            text,
            mood,
            energy,
            tags,
            wc,
            ts: Date.now()
        });
        if (isNew) awardXP(20, 'Entrada no diário');
        if (hasBonus) awardXP(20, 'Bônus 200 palavras');
        setShowDiaryForm(false);
        setText('');
        setMood(0);
        setEnergy(0);
        setTags([]);
    }, [text, selectedDay, state.diary, saveDiary, mood, energy, tags, wc, hasBonus, awardXP]);

    const historyEntries = React.useMemo(() => isMental
        ? (Object.entries(state.diary) as [string, any][])
        : (Object.entries(state.workouts) as [string, any][]), [isMental, state.diary, state.workouts]);

    const filteredEntries = React.useMemo(() => historyEntries
        .sort((a, b) => Number(b[0]) - Number(a[0]))
        .filter(([day, entry]) => {
            if (isMental) {
                const de = entry as DiaryEntry;
                return !search || de.text.toLowerCase().includes(search.toLowerCase()) || de.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
            } else {
                return true;
            }
        }), [historyEntries, isMental, search]);

    const completedDays = React.useMemo(() => (Object.values(state.days) as DayData[]).filter(d => d.completed).length, [state.days]);

    const getDayStatus = React.useCallback((d: number) => {
        const dd = state.days[String(d)] as DayData;
        if (!dd) return d > currentDay ? 'future' : 'none';
        if (dd.completed) return 'completed';
        const doneCount = dd.tasks?.filter(Boolean).length || 0;
        if (doneCount > 0) return 'partial';
        return d > currentDay ? 'future' : 'none';
    }, [state.days, currentDay]);

    const stats = React.useMemo(() => [
        { label: 'Dias concluídos', value: completedDays },
        { label: 'Dias restantes', value: Math.max(0, daysInMonth - currentDay) },
        { label: 'Taxa de conclusão', value: `${Math.round((completedDays / daysInMonth) * 100)}%` },
        { label: 'Streak atual', value: <>{(Object.values(state.days) as DayData[]).filter(d => d.completed).length} <Flame size={16} className="inline" /></> },
    ], [completedDays, daysInMonth, currentDay, state.days]);

    const allTasks = MODULES.flatMap(m => m.tasks);
    const allExercises = Object.values(WORKOUTS).flatMap(w => w.exercises);

    return (
        <div className="space-y-6">
            <AnimatePresence mode="wait">
                <motion.div
                    key="agenda"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-6"
                >
                    <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-6">
                        <div className="space-y-6">
                            <div className={cn(glassCardClass, "p-6")}>
                                <CardGlow />
                                <div className="relative z-10">
                                    <div className="text-[10px] font-bold tracking-[2.5px] uppercase text-gd mb-1">✦ Visão Geral</div>
                                    <div className="text-lg font-bold text-dk dark:text-white mb-3.5">Hoje, {today.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</div>

                                    {/* Tabs Selector */}
                                <div className="grid grid-cols-2 bg-cd/50 p-1.5 rounded-2xl border border-gl/10 mb-8 max-w-md mx-auto">
                                    <button
                                        onClick={() => handleSubTabChange('agenda')}
                                        className={cn(
                                            "flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all relative",
                                            activeSubTab === 'agenda' ? "bg-gd text-white shadow-lg" : "text-gr hover:bg-gp"
                                        )}
                                    >
                                        <Activity size={14} className="shrink-0" />
                                        <span>Minha Agenda</span>
                                    </button>
                                    <button
                                        onClick={() => handleSubTabChange('sleep')}
                                        className={cn(
                                            "flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all relative",
                                            activeSubTab === 'sleep' ? "bg-gd text-white shadow-lg" : "text-gr hover:bg-gp"
                                        )}
                                    >
                                        <Moon size={14} className="shrink-0" />
                                        <span>Rastreador de Sono</span>
                                    </button>
                                </div>

                                <AnimatePresence mode="wait">
                                    {activeSubTab === 'agenda' ? (
                                        <motion.div
                                            key="calendar-grid"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.15 }}
                                        >
                                            <div className="space-y-6">
                                                <div className="grid grid-cols-7 gap-1 sm:gap-2">
                                                    {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
                                                        <div key={d} className="text-center text-[10px] sm:text-xs font-bold text-gr uppercase mb-1 sm:mb-2">{d}</div>
                                                    ))}
                                                    {Array.from({ length: daysInMonth }, (_, i) => {
                                                        const d = i + 1;
                                                        const date = new Date(today.getFullYear(), today.getMonth(), d);
                                                        const dayOfWeek = date.getDay();
                                                        const isToday = d === currentDay;
                                                        const weekStart = currentDay - today.getDay();
                                                        const weekEnd = weekStart + 6;
                                                        const isCurrentWeek = d >= weekStart && d <= weekEnd;

                                                        const status = getDayStatus(d);
                                                        const hasDiary = !!state.diary[String(d)];
                                                        const hasWorkout = (state.workouts[String(d)] || []).length > 0;
                                                        const dateStr = new Date(today.getFullYear(), today.getMonth(), d).toISOString().split('T')[0];
                                                        const hasSleep = !!state.dailyCheckins?.[dateStr]?.sleepHours;

                                                        return (
                                                            <button
                                                                key={i}
                                                                onClick={() => {
                                                                    playSound('UI');
                                                                    setSelectedDay(d);
                                                                }}
                                                                className={cn(
                                                                    "aspect-square rounded-lg flex flex-col items-center justify-center text-[11px] sm:text-sm font-bold transition-all border-2 relative",
                                                                    status === 'completed' ? "bg-gp border-gl text-gd" :
                                                                        status === 'partial' ? "bg-amber-500/10 border-amber-500 text-amber-600 dark:text-amber-400" :
                                                                            isToday ? "bg-gd border-gl text-white shadow-md" :
                                                                                isCurrentWeek ? "bg-gd/10 border-gd/20 text-dk dark:text-white" :
                                                                                    d > currentDay ? "bg-cd border-transparent text-gr opacity-40" : "bg-cd border-transparent text-gr",
                                                                    selectedDay === d && "ring-2 ring-gl ring-offset-2 dark:ring-offset-[#1a2010]"
                                                                )}
                                                            >
                                                                <span className="text-[9px] sm:text-xs leading-tight">
                                                                    {d}
                                                                </span>
                                                                {status === 'completed' && <span className="absolute top-0.5 right-1 text-[7px] sm:text-[9px]">✓</span>}
                                                                <div className="absolute bottom-1 flex gap-0.5">
                                                                    {hasDiary && <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-blue-400" />}
                                                                    {hasWorkout && <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-orange-400" />}
                                                                    {hasSleep && <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-indigo-400" />}
                                                                </div>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                <div className="flex flex-wrap gap-4 mt-4">
                                                    <div className="flex items-center gap-1.5 text-[11px] text-gr">
                                                        <div className="w-3 h-3 bg-gp border border-gl rounded-[3px]" /> Concluído
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-gr">
                                                        <div className="w-3 h-3 bg-amber-500/10 border border-amber-500 rounded-[3px]" /> Parcial
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-gr">
                                                        <div className="w-3 h-3 bg-gd rounded-[3px]" /> Hoje
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-gr">
                                                        <div className="w-3 h-3 bg-cd rounded-[3px] opacity-40" /> Futuro
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-gr">
                                                        <div className="w-1 h-1 bg-blue-400 rounded-full" /> Diário
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-gr">
                                                        <div className="w-1 h-1 bg-orange-400 rounded-full" /> Treino
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-gr">
                                                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" /> Sono
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <SleepTracker />
                                    )}
                                </AnimatePresence>
                                </div>
                            </div>


                            {/* Check-in */}
                            <div id="checkin-card" className={cn(glassCardClass, "p-4")}>
                                <CardGlow />
                                <div className="relative z-10">
                                    <CheckinGrid
                                        hideSleep={true}
                                        initialData={state.dailyCheckins?.[today.toISOString().split('T')[0]]}
                                        onSave={(data) => saveCheckin({ date: today.toISOString().split('T')[0], ...data })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Lembretes */}
                        <div id="treinos-personalizados-card" className={cn(glassCardClass, "p-6 flex flex-col")}>
                            <CardGlow />
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <div className="text-[10px] font-bold tracking-[2.5px] uppercase text-gd mb-1 flex items-center gap-2">
                                            <Clock size={14} /> ✦ Lembretes
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            playSound('UI');
                                            setShowAddReminder(true);
                                        }}
                                        className="w-8 h-8 sm:w-10 sm:h-10 bg-gd text-white rounded-xl hover:bg-gm transition-all flex items-center justify-center shadow-md shadow-gd/20"
                                    >
                                        <Plus size={20} />
                                    </button>
                                </div>

                                {/* Lembretes Diários (Notificações Gerais) */}
                                <div className="flex items-center justify-between p-4 bg-[#f9f7f2] dark:bg-white/5 rounded-xl mb-4">
                                    <div>
                                        <p className="font-bold text-[#1a2010] dark:text-white">Lembretes Diários</p>
                                        <p className="text-xs text-[#6b7280] dark:text-gray-400">Receba avisos para preencher o diário</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            playSound('UI');
                                            updateSettings({ notifications: !state.settings.notifications });
                                        }}
                                        className={cn(
                                            "w-12 h-6 rounded-full transition-colors relative flex-shrink-0",
                                            state.settings.notifications ? "bg-gd" : "bg-gray-300 dark:bg-gray-600"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform",
                                            state.settings.notifications ? "translate-x-7" : "translate-x-1"
                                        )} />
                                    </button>
                                </div>

                                <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                                    {/* Hydration Reminder */}
                                    {state.settings.hydrationReminders && (
                                        <div
                                            onClick={() => {
                                                playSound('UI');
                                                setActiveTab('saude');
                                            }}
                                            className="cursor-pointer flex items-center justify-between p-4 bg-sky-500/5 rounded-2xl border border-sky-500/10 group hover:border-sky-500/30 transition-all"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-sky-500/10 rounded-xl flex items-center justify-center text-sky-600 font-black text-sm shadow-inner">
                                                    2h
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-dk">Hidratação</p>
                                                    <p className="text-[10px] text-gr uppercase font-bold tracking-wider">Intervalo Recorrente</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="px-2 py-1 bg-sky-500/10 text-sky-600 text-[8px] font-bold rounded uppercase">Sistema</div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Supplement Reminders (from today's logs) */}
                                    {(() => {
                                        const todayStr = new Date().toISOString().split('T')[0];
                                        const logs = state.supplementLogs?.[todayStr] || [];
                                        return logs.map(s => (
                                            <div
                                                key={`supp-${s.id}`}
                                                onClick={() => {
                                                    playSound('UI');
                                                    setActiveTab('saude');
                                                    setActiveSubTab('supplements');
                                                }}
                                                className="cursor-pointer flex items-center justify-between p-4 bg-gm/5 rounded-2xl border border-gm/10 group hover:border-gm/30 transition-all"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-gm/10 rounded-xl flex items-center justify-center text-gm font-black text-sm shadow-inner">
                                                        {s.time}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-dk">{s.name}</p>
                                                        <p className="text-[10px] text-gr uppercase font-bold tracking-wider">Suplemento • {s.dosage}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "w-2 h-2 rounded-full",
                                                        s.taken ? "bg-gd" : "bg-gr/30"
                                                    )} />
                                                </div>
                                            </div>
                                        ));
                                    })()}

                                    {state.reminders && state.reminders.length > 0 ? (
                                        state.reminders.map((r) => (
                                            <div key={r.id} className="flex items-center justify-between p-4 bg-cr rounded-2xl border border-gl/5 group">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-gp rounded-xl flex items-center justify-center text-gd font-black text-sm shadow-inner">
                                                        {r.time}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-dk">{r.type}</p>
                                                        <p className="text-[10px] text-gr uppercase font-bold tracking-wider">{r.frequency.join(', ')}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => {
                                                            playSound('UI');
                                                            handleToggleReminder(r.id, r.active);
                                                        }}
                                                        className={cn(
                                                            "w-8 h-4 sm:w-10 sm:h-5 rounded-full transition-colors relative",
                                                            r.active ? "bg-gd" : "bg-cd"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full absolute top-0.5 sm:top-1 transition-transform shadow-sm",
                                                            r.active ? "translate-x-4 sm:translate-x-6" : "translate-x-1"
                                                        )} />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            playSound('UI');
                                                            deleteReminder(r.id);
                                                        }}
                                                        className="p-1.5 sm:p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 bg-cr rounded-2xl border border-dashed border-gl/20">
                                            <p className="text-xs text-gr italic">Nenhum lembrete definido.</p>
                                        </div>
                                    )}
                                </div>

                                <AnimatePresence>
                                    {showAddReminder && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.15 }}
                                            className={cn(
                                                "mt-6 pt-6 border-t border-gl/10 space-y-4 p-4 rounded-2xl",
                                                isMental ? "bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/20" : "bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/20"
                                            )}
                                        >
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className={cn(
                                                    "w-8 h-8 rounded-lg flex items-center justify-center",
                                                    isMental ? "bg-blue-500/10 text-blue-600" : "bg-orange-500/10 text-orange-600"
                                                )}>
                                                    {isMental ? <Wind size={18} /> : <Dumbbell size={18} />}
                                                </div>
                                                <h4 className="text-sm font-bold text-dk dark:text-white">
                                                    Novo Lembrete {isMental ? 'Mental' : 'de Treino'}
                                                </h4>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-bold text-gm uppercase tracking-wider ml-1">Horário</label>
                                                    <input
                                                        type="time"
                                                        value={newReminder.time}
                                                        onChange={e => setNewReminder(prev => ({ ...prev, time: e.target.value }))}
                                                        className="w-full p-3 bg-white dark:bg-sb border border-gl/10 rounded-xl outline-none text-sm font-bold focus:border-gd transition-all"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-bold text-gm uppercase tracking-wider ml-1">Atividade</label>
                                                    <select
                                                        value={newReminder.type}
                                                        onChange={e => setNewReminder(prev => ({ ...prev, type: e.target.value }))}
                                                        className="w-full p-3 bg-white dark:bg-sb border border-gl/10 rounded-xl outline-none text-sm font-bold focus:border-gd transition-all"
                                                    >
                                                        {isMental ? (
                                                            <>
                                                                <option>Meditação</option>
                                                                <option>Respiração</option>
                                                                <option>Diário</option>
                                                                <option>Reflexão</option>
                                                                <option>Pausa Mental</option>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <option>Treino Geral</option>
                                                                <option>Cardio</option>
                                                                <option>Musculação</option>
                                                                <option>Alongamento</option>
                                                                <option>Meditação</option>
                                                            </>
                                                        )}
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-gm uppercase tracking-wider ml-1">Frequência</label>
                                                <div className="flex flex-wrap gap-2">
                                                    {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                                                        <button
                                                            key={day}
                                                            onClick={() => {
                                                                playSound('UI');
                                                                const freq = newReminder.frequency.includes(day)
                                                                    ? newReminder.frequency.filter(d => d !== day)
                                                                    : [...newReminder.frequency, day];
                                                                setNewReminder(prev => ({ ...prev, frequency: freq }));
                                                            }}
                                                            className={cn(
                                                                "px-3 py-2 rounded-xl text-[10px] font-bold transition-all border",
                                                                newReminder.frequency.includes(day)
                                                                    ? "bg-gd text-white border-gd shadow-sm"
                                                                    : "bg-cr text-gr border-gl/5 hover:bg-cd"
                                                            )}
                                                        >
                                                            {day}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="flex gap-2 pt-2">
                                                <button
                                                    onClick={() => {
                                                        playSound('SUCCESS');
                                                        addReminder(newReminder);
                                                        setShowAddReminder(false);
                                                        setSaveMessage('O lembrete foi salvo em agenda');
                                                    }}
                                                    className="flex-1 bg-gd text-white font-bold py-3 rounded-xl text-xs shadow-md hover:bg-gm transition-all"
                                                >
                                                    Salvar Lembrete
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        playSound('UI');
                                                        setShowAddReminder(false);
                                                    }}
                                                    className="px-6 bg-cr text-gr font-bold py-3 rounded-xl text-xs border border-gl/10 hover:bg-cd transition-all"
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <AnimatePresence>
                                    {saveMessage && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            transition={{ duration: 0.15 }}
                                            className="mt-4 p-3 bg-gd/10 border border-gd/20 rounded-xl text-center"
                                        >
                                            <p className="text-xs font-bold text-gd">{saveMessage}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    <AnimatePresence>
                        {selectedDay && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                transition={{ duration: 0.15 }}
                                className={cn(glassCardClass, "p-6 space-y-6")}
                            >
                                <CardGlow />
                                <div className="relative z-10">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-serif text-xl font-bold text-dk dark:text-white">
                                            {selectedDay === currentDay ? 'Hoje' :
                                                selectedDay === currentDay + 1 ? 'Amanhã' :
                                                    new Date(today.getFullYear(), today.getMonth(), selectedDay).toLocaleDateString('pt-BR', {
                                                        day: '2-digit',
                                                        month: '2-digit'
                                                    })
                                            }
                                        </h3>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {isMental ? (
                                        <>
                                            {/* Mente (Diário) */}
                                            <div className="space-y-3 md:col-span-2">
                                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gm">
                                                    <Book size={14} />
                                                    ✦ Diário
                                                </div>
                                                {state.diary[String(selectedDay)] ? (
                                                    <div className="bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-5 rounded-2xl border border-gl/20 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xl">{MOOD_EMOJIS[state.diary[String(selectedDay)].mood]}</span>
                                                            {state.diary[String(selectedDay)].tags?.length > 0 && (
                                                                <span className="text-[10px] text-gr font-bold px-2 py-0.5 bg-cd/50 dark:bg-white/10 rounded-full">
                                                                    {state.diary[String(selectedDay)].tags.length} gratidões registradas
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-dk dark:text-white/90 italic leading-relaxed whitespace-pre-wrap">{state.diary[String(selectedDay)].text}</p>
                                                    </div>
                                                ) : selectedDay === currentDay ? (
                                                    <div className="flex flex-col items-center justify-center gap-3 py-6 bg-white/40 dark:bg-white/5 rounded-2xl border border-dashed border-gd/20">
                                                        <p className="text-xs text-grl italic">Nenhum registro encontrado hoje.</p>
                                                        <button
                                                            onClick={() => {
                                                                playSound('UI');
                                                                setActiveTab('diario');
                                                            }}
                                                            className="px-5 py-2.5 bg-gd text-white rounded-xl text-xs font-bold transition-all shadow-md hover:bg-gm flex items-center gap-2"
                                                        >
                                                            <Book size={14} /> Ir para o Diário
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-grl italic py-4">Nenhuma entrada no diário para este dia.</p>
                                                )}
                                            </div>
                                            {/* Mente (Mental Health Tracking) */}
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gm">
                                                    <Heart size={14} />
                                                    ✦ Registro Mental
                                                </div>

                                                {/* Desktop/Tablet - Original Layout */}
                                                <div className="hidden md:block bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-5 rounded-2xl border border-gl/20 shadow-sm space-y-2">
                                                    <p className="text-xs text-dk dark:text-white">Reflexão de humor: {state.diary[String(selectedDay)]?.text ? 'Registrado' : 'Pendente'}</p>
                                                    <p className="text-xs text-dk dark:text-white">Humor no momento: {state.diary[String(selectedDay)]?.mood || 'Pendente'}</p>
                                                    <p className="text-xs text-dk dark:text-white">Registro de gratidão: {state.diary[String(selectedDay)]?.tags?.length ? 'Registrado' : 'Pendente'}</p>
                                                    <p className="text-xs text-dk dark:text-white">Rotina de bem-estar: {state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]] ? 'Registrado' : 'Pendente'}</p>
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-xs text-dk dark:text-white">Qualidade do sono: {state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]]?.sleepHours ? `${state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]].sleepHours}h` : 'Pendente'}</p>
                                                        {!state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]]?.sleepHours && (
                                                            <button 
                                                                onClick={() => { playSound('UI'); setActiveTab('sono'); }}
                                                                className="text-[9px] font-bold text-indigo-500 hover:underline"
                                                            >
                                                                Registrar
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-dk dark:text-white">Técnicas de respiração: {state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]]?.notes ? 'Registrado' : 'Pendente'}</p>
                                                </div>

                                                {/* Mobile - Refined Layout Avoid horizontal scroll by wrapping and truncating or grid */}
                                                <div className="md:hidden bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-4 rounded-2xl border border-gl/20 shadow-sm flex flex-col gap-2.5 overflow-hidden w-full box-border">
                                                    {[
                                                        { label: 'Reflexão de humor', done: !!state.diary[String(selectedDay)]?.text, val: state.diary[String(selectedDay)]?.text ? 'Concluído' : 'Pendente' },
                                                        { label: 'O Humor no momento', done: !!state.diary[String(selectedDay)]?.mood, val: state.diary[String(selectedDay)]?.mood ? MOOD_EMOJIS[state.diary[String(selectedDay)].mood] : 'Aguardando' },
                                                        { label: 'Registro de gratidão', done: !!state.diary[String(selectedDay)]?.tags?.length, val: state.diary[String(selectedDay)]?.tags?.length ? `${state.diary[String(selectedDay)].tags.length} registros` : 'Indisponível' },
                                                        { label: 'Rotina de bem-estar', done: !!state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]], val: state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]] ? 'Sim' : 'Não' },
                                                        { label: 'Registro de Sono', done: !!state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]]?.sleepHours, val: state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]]?.sleepHours ? `${state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]].sleepHours}h` : 'Pendente' },
                                                        { label: 'Técnicas de respiração', done: !!state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]]?.notes, val: state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]]?.notes ? 'Registrado' : 'Pendente' },
                                                    ].map((item, idx) => (
                                                        <div key={idx} className="flex items-center justify-between bg-white/50 dark:bg-black/10 p-2.5 rounded-xl border border-black/5 dark:border-white/5 break-normal shrink-0">
                                                            <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
                                                                {item.done ? <CheckCircle2 size={14} className="text-gm shrink-0" /> : <Circle size={14} className="text-gray-400 shrink-0" />}
                                                                <span className="text-[11px] font-bold text-dk dark:text-white/90 truncate">{item.label}</span>
                                                            </div>
                                                            <span className={cn("text-[10px] font-black uppercase tracking-wider shrink-0", item.done ? "text-gd" : "text-gr")}>
                                                                {item.val}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            {/* Saúde (Checkin) */}
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gm">
                                                    <Heart size={14} />
                                                    ✦ Saúde
                                                </div>
                                                {state.dailyCheckins?.[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]] ? (
                                                    <div className="bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-5 rounded-2xl border border-gl/20 shadow-sm space-y-2">
                                                        <p className="text-sm text-dk dark:text-white">Peso: {state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]].weight || '--'}kg</p>
                                                        <p className="text-sm text-dk dark:text-white">Hidratação: {state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]].hydration || '--'}ml</p>
                                                        {state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]].sleepHours ? (
                                                            <div className="pt-2 border-t border-gl/10 mt-2">
                                                                <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Moon size={12} /> Sono</p>
                                                                <p className="text-sm text-dk dark:text-white">{state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]].sleepHours}h ({state.dailyCheckins[new Date(today.getFullYear(), today.getMonth(), selectedDay).toISOString().split('T')[0]].sleepQuality}/5)</p>
                                                            </div>
                                                        ) : (
                                                            <div className="pt-2 border-t border-gl/10 mt-2 flex justify-between items-center">
                                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><Moon size={12} /> Sono Pendente</p>
                                                                <button 
                                                                    onClick={() => { playSound('UI'); setActiveTab('sono'); }}
                                                                    className="px-3 py-1 bg-indigo-500/10 text-indigo-600 rounded-lg text-[10px] font-bold hover:bg-indigo-500 hover:text-white transition-all"
                                                                >
                                                                    Registrar
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-grl italic">Nenhum check-in de saúde.</p>
                                                )}
                                            </div>
                                            {/* Treinos */}
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gm">
                                                    <Dumbbell size={14} />
                                                    ✦ Treino
                                                </div>
                                                {(state.workouts[String(selectedDay)] || []).length > 0 ? (
                                                    <div className="bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-5 rounded-2xl border border-gl/20 shadow-sm">
                                                        <p className="text-sm text-dk dark:text-white">{(state.workouts[String(selectedDay)] || []).length} exercícios realizados</p>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-grl italic">Nenhum treino registrado.</p>
                                                )}
                                            </div>
                                            {/* Refeições */}
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gm">
                                                    <CheckSquare size={14} />
                                                    ✦ Refeições
                                                </div>
                                                {state.dailyCheckins[String(selectedDay)]?.dietFollowed ? (
                                                    <div className="bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-5 rounded-2xl border border-gl/20 shadow-sm">
                                                        <p className="text-sm text-dk dark:text-white">Dieta seguida!</p>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-grl italic">Dieta não registrada.</p>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className={cn(glassCardClass, "p-6 flex flex-col")}>
                            <CardGlow />
                            <div className="relative z-10">
                                <div className="text-[10px] font-bold tracking-[2.5px] uppercase text-gd mb-3.5">✦ Histórico de {isMental ? 'Diário' : 'Treinos'}</div>
                                <div className="relative mb-4">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gr" size={14} />
                                    <input
                                        className="w-full pl-9 pr-4 py-2 border-2 border-white/20 rounded-xl font-sans text-[12px] text-dk dark:text-white bg-white/40 dark:bg-white/5 focus:border-gd focus:bg-white dark:focus:bg-white/10 outline-none transition-all"
                                        placeholder={isMental ? "Buscar no diário..." : "Buscar treinos..."}
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                </div>
                                <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[300px] pr-1">
                                    {filteredEntries.length > 0 ? filteredEntries.map(([day, entry]) => (
                                        <div
                                            key={day}
                                            onClick={() => {
                                                playSound('UI');
                                                setSelectedDay(Number(day));
                                            }}
                                            className="bg-cd rounded-xl p-3 border border-gl/10 shadow-sh hover:border-gl hover:translate-x-1 transition-all cursor-pointer group"
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-[9px] font-bold text-gm tracking-wider uppercase">
                                                    {Number(day) === currentDay ? 'Hoje' : new Date(startDate.getTime() + (Number(day) - 1) * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}
                                                </span>
                                                {isMental && <span className="text-[10px]">{MOOD_EMOJIS[(entry as DiaryEntry).mood]}</span>}
                                            </div>
                                            {isMental ? (
                                                <p className="text-[11px] text-gr leading-relaxed line-clamp-1">{(entry as DiaryEntry).text}</p>
                                            ) : (
                                                <p className="text-[11px] text-gr leading-relaxed line-clamp-1">{(entry as string[]).length} exercícios realizados</p>
                                            )}
                                        </div>
                                    )) : (
                                        <p className="text-center py-4 text-[11px] text-grl italic">Nenhuma entrada encontrada.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className={cn(glassCardClass, "p-6")}>
                            <CardGlow />
                            <div className="relative z-10">
                                <div className="text-[10px] font-bold tracking-[2.5px] uppercase text-gd mb-3.5">✦ Estatísticas</div>
                                <div className="space-y-2">
                                    {stats.map((s, i) => (
                                        <div key={i} className="flex justify-between items-center py-2.5 border-b border-white/10 last:border-0">
                                            <span className="text-[13px] text-gr dark:text-gray-400">{s.label}</span>
                                            <span className="text-lg font-serif font-black text-gd">{s.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={cn(glassCardClass, "p-6")}>
                        <CardGlow />
                        <div className="relative z-10">
                            <div className="text-[10px] font-bold tracking-[2.5px] uppercase text-gd mb-3.5">✦ Por Semana</div>
                            <div className="space-y-3">
                                {Array.from({ length: Math.ceil(daysInMonth / 7) }, (_, w) => {
                                    let dn = 0, tot = 0;
                                    for (let d = w * 7 + 1; d <= Math.min(w * 7 + 7, daysInMonth) && d <= currentDay; d++) {
                                        const dd = state.days[String(d)] as DayData;
                                        if (dd) { tot++; if (dd.completed) dn++; }
                                    }
                                    const pct = tot ? Math.round((dn / tot) * 100) : 0;
                                    return (
                                        <div key={w} className="flex items-center gap-3">
                                            <span className="text-[11px] font-bold text-gr dark:text-gray-400 min-w-[60px]">Semana {w + 1}</span>
                                            <div className="flex-1 h-[7px] bg-white/40 dark:bg-white/5 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-gd to-gl rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                                            </div>
                                            <span className="text-[11px] font-black text-gd min-w-[30px] text-right">{pct}%</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
});