import { useAppContext, DayData, DiaryEntry } from '../context/AppContext';
import { MOOD_DATA, MOOD_EMOJIS, MODULES, TOTAL_TASKS } from '../constants';
import { WORKOUTS } from './Treinos';
import { CheckinGrid } from '../components/CheckinGrid';
import { useSoundContext } from '../context/SoundContext';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import React, { useState, useEffect } from 'react';
import { Book, Dumbbell, CheckCircle2, Circle, Search, Calendar as CalendarIcon, CheckSquare, Wind, Heart, Clock, Plus, Trash2, Flame, Moon, Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';



export const Calendario = React.memo(({ initialSubTab, setActiveTab, setActiveSubTab }: { initialSubTab: string | null, setActiveTab: (tab: string) => void, setActiveSubTab: (tab: string | null) => void }) => {
    const { state, saveDiary, deleteDiary, awardXP, updateSettings, addReminder, toggleReminder, deleteReminder, saveCheckin } = useAppContext();
    const { playSound } = useSoundContext();
    const startDate = React.useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);

    const today = React.useMemo(() => new Date(), []);
    const currentDay = today.getDate();

    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth());
    const [selectedDay, setSelectedDay] = useState<number | null>(currentDay);
    const [showDiaryForm, setShowDiaryForm] = useState(false);
    const [showYearPicker, setShowYearPicker] = useState(false);
    const [diaryToDelete, setDiaryToDelete] = useState<string | null>(null);

    const yearRange = React.useMemo(() => {
        const start = viewYear - 6;
        return Array.from({ length: 13 }, (_, i) => start + i);
    }, [viewYear]);

    const prevYear = React.useCallback(() => {
        setSelectedDay(null);
        setViewYear(y => y - 1);
    }, []);

    const nextYear = React.useCallback(() => {
        setSelectedDay(null);
        setViewYear(y => y + 1);
    }, []);

    const daysInMonth = React.useMemo(() => new Date(viewYear, viewMonth + 1, 0).getDate(), [viewYear, viewMonth]);
    const firstDayOfMonth = React.useMemo(() => new Date(viewYear, viewMonth, 1).getDay(), [viewYear, viewMonth]);
    const todayDaysInMonth = React.useMemo(() => new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(), [today]);

    const prevMonth = React.useCallback(() => {
        setSelectedDay(null);
        if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
        else setViewMonth(m => m - 1);
    }, [viewMonth]);

    const nextMonth = React.useCallback(() => {
        setSelectedDay(null);
        if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
        else setViewMonth(m => m + 1);
    }, [viewMonth]);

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
                type: 'Treino Geral'
            }));
        }
    }, [showAddReminder]);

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

    // Convert a calendar date to the relative day key used by Checklist/diary/workouts
    const getRelativeDayKey = React.useCallback((year: number, month: number, day: number): string => {
        const targetDate = new Date(year, month, day);
        const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
        const diffDays = Math.floor((targetDate.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        return String(diffDays + 1);
    }, [startDate]);

    const handleSaveDiary = React.useCallback(() => {
        if (!text.trim() || !selectedDay) return;
        const relKey = getRelativeDayKey(viewYear, viewMonth, selectedDay);
        const isNew = !state.diary[relKey];
        saveDiary(relKey, {
            text,
            mood,
            energy,
            tags,
            wc,
            ts: Date.now()
        });
        if (isNew) awardXP(20, 'Entrada no diário', 'mental');
        if (hasBonus) awardXP(20, 'Bônus 200 palavras', 'mental');
        setShowDiaryForm(false);
        setText('');
        setMood(0);
        setEnergy(0);
        setTags([]);
    }, [text, selectedDay, state.diary, saveDiary, mood, energy, tags, wc, hasBonus, awardXP, getRelativeDayKey, viewYear, viewMonth]);

    const historyEntries = React.useMemo(() => (Object.entries(state.diary) as [string, any][]), [state.diary]);

    const filteredEntries = React.useMemo(() => historyEntries
        .sort((a, b) => Number(b[0]) - Number(a[0]))
        .filter(([day, entry]) => {
            const de = entry as DiaryEntry;
            return !search || de.text.toLowerCase().includes(search.toLowerCase()) || de.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
        }), [historyEntries, search]);

    const completedDays = React.useMemo(() => (Object.values(state.days) as DayData[]).filter(d => d.completed).length, [state.days]);

    const getDayStatus = React.useCallback((d: number) => {
        const viewingDate = new Date(viewYear, viewMonth, d);
        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        if (viewingDate > todayStart) return 'future';
        const relKey = getRelativeDayKey(viewYear, viewMonth, d);
        const dd = state.days[relKey] as DayData;
        if (!dd) return 'none';
        if (dd.completed) return 'completed';
        const doneCount = dd.tasks?.filter(Boolean).length || 0;
        if (doneCount > 0) return 'partial';
        return 'none';
    }, [state.days, viewYear, viewMonth, today, getRelativeDayKey]);

    const stats = React.useMemo(() => [
        { label: 'Dias concluídos', value: completedDays },
        { label: 'Dias restantes', value: Math.max(0, todayDaysInMonth - currentDay) },
        { label: 'Taxa de conclusão', value: `${Math.round((completedDays / todayDaysInMonth) * 100)}%` },
        { label: 'Streak atual', value: <>{(Object.values(state.days) as DayData[]).filter(d => d.completed).length} <Flame size={16} className="inline" /></> },
    ], [completedDays, todayDaysInMonth, currentDay, state.days]);

    const allTasks = MODULES.flatMap(m => m.tasks);
    const allExercises = Object.values(WORKOUTS).flatMap(w => w.exercises);

    return (
        <div className="space-y-6 pb-24 md:pb-4">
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
                            <div id="calendario-grid" className={cn(glassCardClass, "p-6")}>
                                <CardGlow />
                                <div className="relative z-10">
                                    {/* Month/Year Navigation */}
                                    <div className="flex items-center justify-between mb-5 relative">
                                        <button
                                            onClick={prevMonth}
                                            className="w-9 h-9 flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/5 hover:bg-gd/10 hover:text-gd text-gr dark:text-white/60 transition-all"
                                        >
                                            <ChevronLeft size={18} />
                                        </button>
                                        <div className="text-center">
                                            <div className="text-base font-serif font-bold text-dk dark:text-white capitalize">
                                                {new Date(viewYear, viewMonth).toLocaleDateString('pt-BR', { month: 'long' })}
                                            </div>
                                            <button
                                                onClick={() => { playSound('UI'); setShowYearPicker(v => !v); }}
                                                className="text-[10px] font-bold text-gd uppercase tracking-[2px] hover:opacity-70 transition-opacity flex items-center gap-1 mx-auto"
                                            >
                                                {viewYear}
                                                <ChevronRight size={10} className={cn("transition-transform duration-200", showYearPicker ? "rotate-90" : "rotate-0")} />
                                            </button>
                                        </div>
                                        <button
                                            onClick={nextMonth}
                                            className="w-9 h-9 flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/5 hover:bg-gd/10 hover:text-gd text-gr dark:text-white/60 transition-all"
                                        >
                                            <ChevronRight size={18} />
                                        </button>

                                        {/* Year Picker Dropdown */}
                                        <AnimatePresence>
                                            {showYearPicker && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                                                    transition={{ duration: 0.15 }}
                                                    className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-30 bg-sb border border-black/10 dark:border-white/10 rounded-2xl shadow-xl p-3 w-56"
                                                >
                                                    <div className="flex items-center justify-between mb-2 px-1">
                                                        <button
                                                            onClick={() => { prevYear(); }}
                                                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/5 dark:bg-white/10 hover:bg-gd/10 hover:text-gd text-gr transition-all"
                                                        >
                                                            <ChevronLeft size={14} />
                                                        </button>
                                                        <span className="text-[10px] font-bold text-gr uppercase tracking-wider">Selecionar Ano</span>
                                                        <button
                                                            onClick={() => { nextYear(); }}
                                                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/5 dark:bg-white/10 hover:bg-gd/10 hover:text-gd text-gr transition-all"
                                                        >
                                                            <ChevronRight size={14} />
                                                        </button>
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-1.5">
                                                        {yearRange.map(yr => (
                                                            <button
                                                                key={yr}
                                                                onClick={() => {
                                                                    playSound('UI');
                                                                    setViewYear(yr);
                                                                    setSelectedDay(null);
                                                                    setShowYearPicker(false);
                                                                }}
                                                                className={cn(
                                                                    "py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all",
                                                                    yr === viewYear
                                                                        ? "bg-gd text-white shadow-sm"
                                                                        : yr === today.getFullYear()
                                                                            ? "bg-gd/10 text-gd border border-gd/20"
                                                                            : "text-gr dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/5"
                                                                )}
                                                            >
                                                                {yr}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="grid grid-cols-7 gap-1 sm:gap-2">
                                            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
                                                <div key={d} className="text-center text-[10px] sm:text-xs font-bold text-gr uppercase mb-1 sm:mb-2">{d}</div>
                                            ))}
                                            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                                                <div key={`offset-${i}`} />
                                            ))}
                                            {Array.from({ length: daysInMonth }, (_, i) => {
                                                const d = i + 1;
                                                const isCurrentMonthYear = viewYear === today.getFullYear() && viewMonth === today.getMonth();
                                                const isToday = isCurrentMonthYear && d === currentDay;
                                                const weekStart = currentDay - today.getDay();
                                                const weekEnd = weekStart + 6;
                                                const isCurrentWeek = isCurrentMonthYear && d >= weekStart && d <= weekEnd;
                                                const status = getDayStatus(d);
                                                const dateStr = new Date(viewYear, viewMonth, d).toISOString().split('T')[0];
                                                const relKey = getRelativeDayKey(viewYear, viewMonth, d);
                                                const hasDiary = !!state.diary[relKey];
                                                const hasWorkout = (state.workouts[relKey] || []).length > 0;
                                                const hasSleep = !!state.dailyCheckins?.[dateStr]?.sleepHours;

                                                return (
                                                    <button
                                                        key={i}
                                                        onClick={() => { playSound('UI'); setSelectedDay(d); }}
                                                        className={cn(
                                                            "aspect-square rounded-lg flex flex-col items-center justify-center text-[11px] sm:text-sm font-bold transition-all border-2 relative",
                                                            status === 'completed' ? "bg-gp border-gl text-gd" :
                                                                 status === 'partial' ? "bg-[#3A86FF]/10 border-[#3A86FF] text-[#3A86FF]" :
                                                                    isToday ? "bg-gd border-gl text-white shadow-md" :
                                                                        isCurrentWeek ? "bg-gd/10 border-gd/20 text-dk dark:text-white" :
                                                                            status === 'future' ? "bg-cd border-transparent text-gr opacity-40" : "bg-cd border-transparent text-gr",
                                                            selectedDay === d && "ring-2 ring-gl ring-offset-2 dark:ring-offset-[#1a2010]"
                                                        )}
                                                    >
                                                        <span className="text-[9px] sm:text-xs leading-tight">{d}</span>
                                                        {status === 'completed' && <span className="absolute top-0.5 right-1 text-[7px] sm:text-[9px]">✓</span>}
                                                        <div className="absolute bottom-1 flex gap-0.5">
                                                            {hasDiary && <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-blue-400" />}
                                                            {hasWorkout && <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-cyan-400" />}
                                                            {hasSleep && <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-indigo-400" />}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <div className="flex flex-wrap gap-4 mt-4">
                                            <div className="flex items-center gap-1.5 text-[11px] text-gr"><div className="w-3 h-3 bg-gp border border-gl rounded-[3px]" /> Concluído</div>
                                            <div className="flex items-center gap-1.5 text-[11px] text-gr"><div className="w-3 h-3 bg-[#3A86FF]/10 border border-[#3A86FF] rounded-[3px]" /> Parcial</div>
                                            <div className="flex items-center gap-1.5 text-[11px] text-gr"><div className="w-3 h-3 bg-gd rounded-[3px]" /> Hoje</div>
                                            <div className="flex items-center gap-1.5 text-[11px] text-gr"><div className="w-3 h-3 bg-cd rounded-[3px] opacity-40" /> Futuro</div>
                                            <div className="flex items-center gap-1.5 text-[11px] text-gr"><div className="w-1 h-1 bg-blue-400 rounded-full" /> Diário</div>
                                            <div className="flex items-center gap-1.5 text-[11px] text-gr"><div className="w-1 h-1 bg-cyan-400 rounded-full" /> Treino</div>
                                            <div className="flex items-center gap-1.5 text-[11px] text-gr"><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" /> Sono</div>
                                        </div>
                                    </div>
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
                                <div className="flex items-center justify-between p-4 bg-cr dark:bg-white/5 rounded-xl mb-4">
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
                                            className="mt-6 pt-6 border-t border-gl/10 space-y-4 p-4 rounded-2xl bg-gm/5 dark:bg-gm/10 border border-gm/20"
                                        >
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gm/10 text-gm">
                                                    <Wind size={18} />
                                                </div>
                                                <h4 className="text-sm font-bold text-dk dark:text-white">
                                                    Novo Lembrete de Bem-Estar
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
                                                                <option>Treino Geral</option>
                                                                <option>Cardio</option>
                                                                <option>Musculação</option>
                                                                <option>Alongamento</option>
                                                                <option>Meditação</option>
                                                                <option>Respiração</option>
                                                                <option>Diário</option>
                                                                <option>Reflexão</option>
                                                                <option>Pausa Mental</option>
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
                                            {viewYear === today.getFullYear() && viewMonth === today.getMonth() && selectedDay === currentDay
                                                ? 'Hoje'
                                                : new Date(viewYear, viewMonth, selectedDay!).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: viewYear !== today.getFullYear() ? 'numeric' : undefined })
                                            }
                                        </h3>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {/* Mente (Diário) */}
                                            <div className="space-y-3 md:col-span-2">
                                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gm">
                                                    <Book size={14} />
                                                    ✦ Diário
                                                </div>
                                                {state.diary[selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''] ? (
                                                    <div className="bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-5 rounded-2xl border border-gl/20 shadow-sm flex flex-col gap-3">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xl">{MOOD_EMOJIS[state.diary[selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''].mood]}</span>
                                                            {state.diary[selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''].tags?.length > 0 && (
                                                                <span className="text-[10px] text-gr font-bold px-2 py-0.5 bg-cd/50 dark:bg-white/10 rounded-full">
                                                                    {state.diary[selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''].tags.length} gratidões registradas
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-dk dark:text-white/90 italic leading-relaxed whitespace-pre-wrap">{state.diary[selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''].text}</p>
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
                                                    {(() => { const selRelKey = selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''; const selDateStr = selectedDay ? new Date(viewYear, viewMonth, selectedDay).toISOString().split('T')[0] : ''; const selCheckin = state.dailyCheckins?.[selDateStr]; const selDiary = state.diary[selRelKey]; return (<>
                                                    <p className="text-xs text-dk dark:text-white">Reflexão de humor: {selDiary?.text ? 'Registrado' : 'Pendente'}</p>
                                                    <p className="text-xs text-dk dark:text-white">Humor no momento: {selDiary?.mood || 'Pendente'}</p>
                                                    <p className="text-xs text-dk dark:text-white">Registro de gratidão: {selDiary?.tags?.length ? 'Registrado' : 'Pendente'}</p>
                                                    <p className="text-xs text-dk dark:text-white">Rotina de bem-estar: {selCheckin ? 'Registrado' : 'Pendente'}</p>
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-xs text-dk dark:text-white">Qualidade do sono: {selCheckin?.sleepHours ? `${selCheckin.sleepHours}h` : 'Pendente'}</p>
                                                        {!selCheckin?.sleepHours && (
                                                            <button 
                                                                onClick={() => { playSound('UI'); setActiveTab('sono'); }}
                                                                className="text-[9px] font-bold text-indigo-500 hover:underline"
                                                            >
                                                                Registrar
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-dk dark:text-white">Técnicas de respiração: {selCheckin?.notes ? 'Registrado' : 'Pendente'}</p>
                                                    </>); })()}
                                                </div>

                                                {/* Mobile - Refined Layout Avoid horizontal scroll by wrapping and truncating or grid */}
                                                <div className="md:hidden bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-4 rounded-2xl border border-gl/20 shadow-sm flex flex-col gap-2.5 overflow-hidden w-full box-border">
                                                    {(() => { const selRelKey2 = selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''; const selDateStr2 = selectedDay ? new Date(viewYear, viewMonth, selectedDay).toISOString().split('T')[0] : ''; const selCheckin2 = state.dailyCheckins?.[selDateStr2]; const selDiary2 = state.diary[selRelKey2]; return [
                                                        { label: 'Reflexão de humor', done: !!selDiary2?.text, val: selDiary2?.text ? 'Concluído' : 'Pendente' },
                                                        { label: 'O Humor no momento', done: !!selDiary2?.mood, val: selDiary2?.mood ? MOOD_EMOJIS[selDiary2.mood] : 'Aguardando' },
                                                        { label: 'Registro de gratidão', done: !!selDiary2?.tags?.length, val: selDiary2?.tags?.length ? `${selDiary2.tags.length} registros` : 'Indisponível' },
                                                        { label: 'Rotina de bem-estar', done: !!selCheckin2, val: selCheckin2 ? 'Sim' : 'Não' },
                                                        { label: 'Registro de Sono', done: !!selCheckin2?.sleepHours, val: selCheckin2?.sleepHours ? `${selCheckin2.sleepHours}h` : 'Pendente' },
                                                        { label: 'Técnicas de respiração', done: !!selCheckin2?.notes, val: selCheckin2?.notes ? 'Registrado' : 'Pendente' },
                                                    ]; })().map((item, idx) => (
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
                                            {/* Saúde (Checkin) */}
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gm">
                                                    <Heart size={14} />
                                                    ✦ Saúde
                                                </div>
                                                {(() => { const selDateStr3 = selectedDay ? new Date(viewYear, viewMonth, selectedDay).toISOString().split('T')[0] : ''; const selCheckin3 = state.dailyCheckins?.[selDateStr3]; const selRelKey3 = selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''; return selCheckin3 ? (
                                                    <div className="bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-5 rounded-2xl border border-gl/20 shadow-sm space-y-2">
                                                        <p className="text-sm text-dk dark:text-white">Peso: {selCheckin3.weight || '--'}kg</p>
                                                        <p className="text-sm text-dk dark:text-white">Hidratação: {selCheckin3.hydration || '--'}ml</p>
                                                        {selCheckin3.sleepHours ? (
                                                            <div className="pt-2 border-t border-gl/10 mt-2">
                                                                <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Moon size={12} /> Sono</p>
                                                                <p className="text-sm text-dk dark:text-white">{selCheckin3.sleepHours}h ({selCheckin3.sleepQuality}/5)</p>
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
                                                ); })()
                                                }
                                            </div>
                                            {/* Treinos */}
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gm">
                                                    <Dumbbell size={14} />
                                                    ✦ Treino
                                                </div>
                                                {(() => { const selRelKey4 = selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : ''; const wk = (state.workouts[selRelKey4] || []); return wk.length > 0 ? (
                                                    <div className="bg-gradient-to-br from-white to-cr dark:from-cd dark:to-black/20 p-5 rounded-2xl border border-gl/20 shadow-sm">
                                                        <p className="text-sm text-dk dark:text-white">{wk.length} exercícios realizados</p>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-grl italic">Nenhum treino registrado.</p>
                                                ); })()}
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
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className={cn(glassCardClass, "p-6 flex flex-col")}>
                            <CardGlow />
                            <div className="relative z-10">
                                <div className="text-[10px] font-bold tracking-[2.5px] uppercase text-gd mb-3.5">✦ Histórico de Diário</div>
                                <div className="relative mb-4">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gr" size={14} />
                                    <input
                                        className="w-full pl-9 pr-4 py-2 border-2 border-white/20 rounded-xl font-sans text-[12px] text-dk dark:text-white bg-white/40 dark:bg-white/5 focus:border-gd focus:bg-white dark:focus:bg-white/10 outline-none transition-all"
                                        placeholder="Buscar no diário..."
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
                                                const entryDate = new Date(startDate.getTime() + (Number(day) - 1) * 24 * 60 * 60 * 1000);
                                                setViewYear(entryDate.getFullYear());
                                                setViewMonth(entryDate.getMonth());
                                                setSelectedDay(entryDate.getDate());
                                                setTimeout(() => {
                                                    const el = document.getElementById('calendario-grid');
                                                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                                }, 100);
                                            }}
                                            className="bg-cd rounded-xl p-3 border border-gl/10 shadow-sh hover:border-gl hover:translate-x-1 transition-all cursor-pointer group relative"
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-[9px] font-bold text-gm tracking-wider uppercase">
                                                    {Number(day) === currentDay ? 'Hoje' : new Date(startDate.getTime() + (Number(day) - 1) * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px]">{MOOD_EMOJIS[(entry as DiaryEntry).mood]}</span>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            playSound('UI');
                                                            setDiaryToDelete(day);
                                                        }}
                                                        className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                            <p className="text-[11px] text-gr leading-relaxed line-clamp-1">{(entry as DiaryEntry).text}</p>
                                        </div>
                                    )) : (
                                        <p className="text-center py-4 text-[11px] text-grl italic">Nenhuma entrada encontrada.</p>
                                    )}
                                </div>
                                <AnimatePresence>
                                    {diaryToDelete && (
                                        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                                className={cn(glassCardClass, "w-full max-w-sm p-6 overflow-hidden border border-red-500/20")}
                                            >
                                                <CardGlow />
                                                <div className="relative z-10 text-center space-y-4">
                                                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-2 text-red-500 shadow-lg shadow-red-500/20">
                                                        <Trash2 size={32} />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-lg font-black text-dk dark:text-white mb-1">Apagar Registro?</h3>
                                                        <p className="text-xs text-gr dark:text-white/60 leading-relaxed px-4">
                                                            Esta ação não pode ser desfeita. O registro do dia será removido permanentemente.
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-3 pt-2">
                                                        <button
                                                            onClick={() => { playSound('UI'); setDiaryToDelete(null); }}
                                                            className="flex-1 px-4 py-3 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gr dark:text-white font-bold text-xs rounded-2xl transition-all"
                                                        >
                                                            Cancelar
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                playSound('UI');
                                                                deleteDiary(diaryToDelete);
                                                                setDiaryToDelete(null);
                                                            }}
                                                            className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-black text-xs rounded-2xl shadow-lg shadow-red-500/30 transition-all hover:scale-[1.02] active:scale-95"
                                                        >
                                                            Apagar
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        </div>
                                    )}
                                </AnimatePresence>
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