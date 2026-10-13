import { localDateKey } from '../../utils/dateKey';
import { useLocalDateKey } from '../../hooks/useLocalDateKey';
import { calculateStreak } from '../../utils/gamification';
import { getJourneyDay } from '../../utils/journey';
import { useAppContext, DayData, DiaryEntry } from '../../context/AppContext';
import { WorkoutTimeline } from '../../components/WorkoutTimeline';
import { MOOD_DATA, MOOD_EMOJIS, MODULES, TOTAL_TASKS, MEAL_PLAN } from '../../constants';
import { WORKOUTS } from '../Treinos';
import { CheckinGrid } from '../../components/CheckinGrid';
import { useSoundContext } from '../../context/SoundContext';
import { useBilling } from '../../billing/BillingContext';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition, panelTransition, softOut } from '../../lib/motion';
import { openSystemNotificationSettings } from '../../utils/notificationSettings';
import { CardGlow } from '../../components/CardGlow';
import { PageHero } from '../../components/PageHero';
import React, { useState, useEffect } from 'react';
import { Book, BookOpen, Dumbbell, Utensils, CheckCircle2, Search, Calendar as CalendarIcon, Wind, Heart, Clock, Plus, Trash2, Flame, Moon, Activity, ChevronLeft, ChevronRight, Frown, Meh, Smile, SmilePlus, TrendingUp, Droplets, Scale, BarChart2, Bell, Pill, Lock, Footprints, NotebookPen, Quote, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { countDiaryWords, splitDiaryText } from '../../lib/diary';
import { triggerHaptic } from '../../utils/haptic';
import { useModalDismiss } from '../../hooks/useModalDismiss';



export const Calendario = React.memo(({ initialSubTab, setActiveTab, setActiveSubTab }: { initialSubTab: string | null, setActiveTab: (tab: string) => void, setActiveSubTab: (tab: string | null) => void }) => {
    const { state, saveDiary, deleteDiary, awardXP, updateSettings, addReminder, toggleReminder, deleteReminder, saveCheckin } = useAppContext();
    const { playSound } = useSoundContext();
    const { entitlements, openUpgrade } = useBilling();
    const startDate = React.useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);

    const todayKey = useLocalDateKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const today = React.useMemo(() => new Date(), [todayKey]);
    const currentDay = today.getDate();

    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth());
    const [selectedDay, setSelectedDay] = useState<number | null>(currentDay);
    const [showDiaryForm, setShowDiaryForm] = useState(false);
    const [showYearPicker, setShowYearPicker] = useState(false);
    const [diaryToDelete, setDiaryToDelete] = useState<string | null>(null);
    // Voltar e Esc fecham a confirmação (B12).
    useModalDismiss(!!diaryToDelete, () => setDiaryToDelete(null));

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
    const [calTab, setCalTab] = useState<'calendario' | 'treinos' | 'lembretes' | 'resumo'>('calendario');
    const [dayCardTab, setDayCardTab] = useState<'diario' | 'saude' | 'treino' | 'refeicoes'>('diario');
    const customReminderCount = state.reminders?.length || 0;
    const canAddCustomReminder = customReminderCount < entitlements.maxAdvancedReminders;
    const openAddReminder = React.useCallback(() => {
        if (!canAddCustomReminder) {
            openUpgrade('advanced_reminders', 'calendario');
            return;
        }
        setShowAddReminder(true);
    }, [canAddCustomReminder, openUpgrade]);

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
        if (!initialSubTab) return;

        if (initialSubTab === 'treinos-personalizados' || initialSubTab === 'treinos-historico') {
            setCalTab('treinos');
            const element = document.getElementById('treinos-personalizados-card');
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            setTimeout(() => setActiveSubTab(null), 1000);
            return;
        }

        if (initialSubTab === 'diario-historico' || initialSubTab === 'xp-historico') {
            setCalTab('resumo');
            setTimeout(() => setActiveSubTab(null), 300);
            return;
        }

        if (
            initialSubTab === 'saude-historico' ||
            initialSubTab === 'mental-historico' ||
            initialSubTab === 'sono-historico' ||
            initialSubTab === 'passos-historico'
        ) {
            setCalTab('calendario');
            setSelectedDay(currentDay);
            setDayCardTab('saude');
            setTimeout(() => setActiveSubTab(null), 300);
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

    const openNotificationSettingsAndRefresh = React.useCallback(async () => {
        await openSystemNotificationSettings();
        if (typeof window !== 'undefined' && 'Notification' in window) {
            setNotifPermission(Notification.permission);
        }
    }, []);

    const handleToggleReminder = React.useCallback(async (id: string, currentlyActive: boolean) => {
        if (!currentlyActive && typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission === 'default') {
                const permission = await Notification.requestPermission();
                setNotifPermission(permission);
                if (permission !== 'granted') return;
            } else if (Notification.permission === 'denied') {
                await openNotificationSettingsAndRefresh();
                return;
            }
        }
        toggleReminder(id);
    }, [openNotificationSettingsAndRefresh, toggleReminder]);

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
    // Busca adiada e lista em páginas de 20: antes tudo era desenhado e reprocessado a cada tecla (M10).
    const deferredSearch = React.useDeferredValue(search);
    const [historyLimit, setHistoryLimit] = useState(20);
    useEffect(() => { setHistoryLimit(20); }, [deferredSearch]);

    const filteredEntries = React.useMemo(() => [...historyEntries]
        .sort((a, b) => Number(b[0]) - Number(a[0]))
        .filter(([day, entry]) => {
            const de = entry as DiaryEntry;
            const parsed = splitDiaryText(de.text);
            const searchable = [
                parsed.body,
                parsed.gratitude,
                ...parsed.activityLines,
                ...(de.tags || []),
            ].join(' ').toLowerCase();
            return !deferredSearch || searchable.includes(deferredSearch.toLowerCase());
        }), [historyEntries, deferredSearch]);

    // Dias concluídos no mês corrente (antes contava a jornada inteira) e sequência real (B1).
    const completedDays = React.useMemo(() => {
        let n = 0;
        for (let d = 1; d <= currentDay; d++) {
            if ((state.days[getRelativeDayKey(today.getFullYear(), today.getMonth(), d)] as DayData | undefined)?.completed) n++;
        }
        return n;
    }, [state.days, currentDay, today, getRelativeDayKey]);
    const currentStreak = React.useMemo(() => calculateStreak(state.days, getJourneyDay(state.startDate, today)), [state.days, state.startDate, today]);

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
        { label: 'Sequência atual', value: <>{currentStreak} <Flame size={16} className="inline" /></> },
    ], [completedDays, todayDaysInMonth, currentDay, currentStreak]);
    const activeReminders = React.useMemo(() => (state.reminders || []).filter(reminder => reminder.active).length, [state.reminders]);
    const diaryEntriesCount = React.useMemo(() => Object.keys(state.diary || {}).length, [state.diary]);
    const monthCompletionRate = React.useMemo(() => `${Math.round((completedDays / Math.max(1, todayDaysInMonth)) * 100)}%`, [completedDays, todayDaysInMonth]);

    const allTasks = MODULES.flatMap(m => m.tasks);
    const allExercises = Object.values(WORKOUTS).flatMap(w => Object.values(w.schedule).flatMap(d => d?.exercises ?? []));

    const moodIcon = (m: number) => {
        if (m <= 1) return <Frown size={16} className="text-red-400" />;
        if (m === 2) return <Meh size={16} className="text-orange-400" />;
        if (m === 3) return <Smile size={16} className="text-yellow-400" />;
        if (m === 4) return <Smile size={16} className="text-green-400" />;
        return <SmilePlus size={16} className="text-gd" />;
    };

    return (
        <div className="app-page-spacing app-page-stack">
            <PageHero
                eyebrow="Agenda"
                title="Painel da jornada"
                description={`${today.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })} - calendário, check-in, treinos e lembretes em uma visão única.`}
                icon={CalendarIcon}
                metrics={[
                    {
                        icon: CheckCircle2,
                        label: 'Concluídos',
                        value: completedDays,
                        helper: 'dias registrados',
                    },
                    {
                        icon: TrendingUp,
                        label: 'Taxa',
                        value: monthCompletionRate,
                        helper: 'conclusão do mês',
                    },
                    {
                        icon: Bell,
                        label: 'Avisos',
                        value: activeReminders,
                        helper: `${state.reminders?.length || 0} lembretes`,
                    },
                    {
                        icon: Book,
                        label: 'Diário',
                        value: diaryEntriesCount,
                        helper: 'entradas salvas',
                    },
                ]}
            />
            {/* Page header */}
            <div className="hidden items-center justify-between">
                <div>
                    <h1 className="text-xl font-serif font-black text-dk dark:text-white">Agenda</h1>
                    <p className="text-[12.5px] text-gr mt-0.5">
                        {today.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-gd/10 border border-gd/20 text-gd">
                        <span className="text-base font-black leading-none">{completedDays}</span>
                        <span className="text-[11px] font-bold ">dias ✓</span>
                    </div>
                </div>
            </div>

            {/* Tab bar */}
            <div className="flex gap-1 rounded-2xl border border-black/5 bg-white/60 p-1 shadow-sm backdrop-blur-xl dark:border-white/8 dark:bg-white/[0.04]">
                {([
                    { id: 'calendario' as const, label: 'Agenda', icon: CalendarIcon },
                    { id: 'treinos' as const, label: 'Treinos', icon: Dumbbell },
                    { id: 'lembretes' as const, label: 'Avisos', icon: Clock },
                    { id: 'resumo' as const, label: 'Resumo', icon: BarChart2 },
                ]).map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => { playSound('UI'); setCalTab(id); }}
                        className={cn(
                            'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all',
                            calTab === id
                                ? 'bg-gd text-white shadow-lg shadow-gd/20'
                                : 'text-gr dark:text-white/40 hover:text-dk dark:hover:text-white'
                        )}
                    >
                        <Icon size={13} />
                        {label}
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                {/* Tab: Calendário */}
                {calTab === 'calendario' && (
                    <motion.div
                        key="calendario"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={pageTransition}
                        className="space-y-4"
                    >
                        {/* Calendar card */}
                        <div id="calendario-grid" className={cn(glassCardClass, "p-5")}>
                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gd opacity-70 rounded-t-3xl" />
                            <CardGlow />
                            <div className="relative z-10">
                                {/* Month/Year Navigation */}
                                <div className="flex items-center justify-between mb-5 relative">
                                    <button
                                        onClick={prevMonth}
                                        aria-label="Mês anterior"
                                        className="w-9 h-9 flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/8 hover:bg-gd/10 hover:text-gd text-gr dark:text-white/60 transition-all"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <div className="text-center relative">
                                        <div className="text-base font-serif font-black text-dk dark:text-white capitalize">
                                            {new Date(viewYear, viewMonth).toLocaleDateString('pt-BR', { month: 'long' })}
                                        </div>
                                        <button
                                            onClick={() => { playSound('UI'); setShowYearPicker(v => !v); }}
                                            className="text-xs font-bold text-gd hover:opacity-70 transition-opacity flex items-center gap-1 mx-auto"
                                        >
                                            {viewYear}
                                            <ChevronRight size={10} className={cn("transition-transform duration-200", showYearPicker ? "rotate-90" : "rotate-0")} />
                                        </button>
                                        <AnimatePresence>
                                            {showYearPicker && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                                                    transition={panelTransition}
                                                    className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-30 bg-sb border border-black/10 dark:border-white/10 rounded-2xl shadow-xl p-3 w-56"
                                                >
                                                    <div className="flex items-center justify-between mb-2 px-1">
                                                        <button onClick={prevYear} aria-label="Ano anterior" className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/5 dark:bg-white/10 hover:bg-gd/10 hover:text-gd text-gr transition-all">
                                                            <ChevronLeft size={14} />
                                                        </button>
                                                        <span className="text-xs font-bold text-gr tracking-wider">Selecionar Ano</span>
                                                        <button onClick={nextYear} aria-label="Próximo ano" className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/5 dark:bg-white/10 hover:bg-gd/10 hover:text-gd text-gr transition-all">
                                                            <ChevronRight size={14} />
                                                        </button>
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-1.5">
                                                        {yearRange.map(yr => (
                                                            <button
                                                                key={yr}
                                                                onClick={() => { playSound('UI'); setViewYear(yr); setSelectedDay(null); setShowYearPicker(false); }}
                                                                className={cn(
                                                                    "py-1.5 px-2 rounded-xl text-[12.5px] font-bold transition-all",
                                                                    yr === viewYear ? "bg-gd text-white shadow-sm" :
                                                                    yr === today.getFullYear() ? "bg-gd/10 text-gd border border-gd/20" :
                                                                    "text-gr dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/5"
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
                                    <div className="flex items-center gap-1.5">
                                        {(viewYear !== today.getFullYear() || viewMonth !== today.getMonth() || selectedDay !== currentDay) && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    triggerHaptic('light');
                                                    playSound('UI');
                                                    setViewYear(today.getFullYear());
                                                    setViewMonth(today.getMonth());
                                                    setSelectedDay(currentDay);
                                                }}
                                                className="px-2.5 py-1.5 rounded-xl text-xs font-black tracking-wider bg-gd/10 text-gd border border-gd/25 hover:bg-gd/20 transition-all active:scale-95 select-none"
                                            >
                                                Hoje
                                            </button>
                                        )}
                                        <button
                                            onClick={nextMonth}
                                            aria-label="Próximo mês"
                                            className="w-9 h-9 flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/5 hover:bg-gd/10 hover:text-gd text-gr dark:text-white/60 transition-all"
                                        >
                                            <ChevronRight size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Day grid */}
                                <div className="grid grid-cols-7 gap-1">
                                    {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((d, i) => (
                                        <div key={i} className="text-center text-[11px] font-black text-gr/60 tracking-wider mb-2 py-1">{d.slice(0,1)}</div>
                                    ))}
                                    {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`o-${i}`} />)}
                                    {Array.from({ length: daysInMonth }, (_, i) => {
                                        const d = i + 1;
                                        const isCurrentMonthYear = viewYear === today.getFullYear() && viewMonth === today.getMonth();
                                        const isToday = isCurrentMonthYear && d === currentDay;
                                        const status = getDayStatus(d);
                                        const relKey = getRelativeDayKey(viewYear, viewMonth, d);
                                        const hasDiary = !!state.diary[relKey];
                                        const hasWorkout = (state.workouts[relKey] || []).length > 0;
                                        const dateStr = localDateKey(new Date(viewYear, viewMonth, d));
                                        const dayCheckin = state.dailyCheckins?.[dateStr];
                                        const hasSleep = !!dayCheckin?.sleepHours;
                                        const hasHydration = (dayCheckin?.hydration ?? 0) >= (state.hydrationGoal || 2000);
                                        const isSelected = selectedDay === d;
                                        return (
                                            <button
                                                key={d}
                                                onClick={() => { triggerHaptic('light'); playSound('UI'); setSelectedDay(d); setDayCardTab('diario'); }}
                                                className={cn(
                                                    "aspect-square rounded-xl flex flex-col items-center justify-center text-[13px] font-bold transition-all relative select-none active:scale-95",
                                                    status === 'completed'
                                                        ? "bg-gd/15 border border-gd/50 text-gd"
                                                        : status === 'partial'
                                                        ? "bg-yellow-400/10 border border-yellow-400/40 text-yellow-500 dark:text-yellow-400"
                                                        : isToday
                                                        ? "bg-gd border-gd text-white shadow-md shadow-gd/30"
                                                        : status === 'future'
                                                        ? "opacity-30 text-gr"
                                                        : "text-gr dark:text-white/50",
                                                    isSelected && !isToday && "ring-2 ring-gd ring-offset-1 dark:ring-offset-[#0d1117]"
                                                )}
                                            >
                                                <span className="leading-none">{d}</span>
                                                {status === 'completed' && (
                                                    <CheckCircle2 size={8} className="absolute top-0.5 right-0.5 text-gd" />
                                                )}
                                                <div className="absolute bottom-0.5 flex gap-0.5">
                                                    {hasDiary && <div className="w-1 h-1 rounded-full bg-blue-400" title="Diário" />}
                                                    {hasWorkout && <div className="w-1 h-1 rounded-full bg-gm" title="Treino" />}
                                                    {hasSleep && <div className="w-1 h-1 rounded-full bg-indigo-400" title="Sono" />}
                                                    {hasHydration && <div className="w-1 h-1 rounded-full bg-cyan-400" title="Meta de água" />}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Legend */}
                                <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4 pt-3 border-t border-black/5 dark:border-white/5">
                                    {[
                                        { bg: 'bg-gd/20 border border-gd/50', label: 'Concluído' },
                                        { bg: 'bg-yellow-400/15 border border-yellow-400/40', label: 'Parcial' },
                                        { bg: 'bg-gd', label: 'Hoje' },
                                    ].map((l, i) => (
                                        <div key={i} className="flex items-center gap-1.5">
                                            <div className={cn('w-3 h-3 rounded-md', l.bg)} />
                                            <span className="text-xs text-gr font-medium">{l.label}</span>
                                        </div>
                                    ))}
                                    <div className="flex items-center gap-1.5"><div className="flex gap-0.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-400" /><div className="w-1.5 h-1.5 rounded-full bg-gm" /><div className="w-1.5 h-1.5 rounded-full bg-indigo-400" /><div className="w-1.5 h-1.5 rounded-full bg-cyan-400" /></div><span className="text-xs text-gr font-medium">Diário · Treino · Sono · Água</span></div>
                                </div>
                            </div>
                        </div>

                        {/* Check-in */}
                        <div id="checkin-card" className={cn(glassCardClass, "p-4")}>
                            <CardGlow />
                            <div className="relative z-10">
                                <CheckinGrid
                                    hideSleep={true}
                                    initialData={state.dailyCheckins?.[localDateKey(today)]}
                                    onSave={(data) => saveCheckin({ date: localDateKey(today), ...data })}
                                />
                            </div>
                        </div>

                        {/* Selected day panel */}
                        <AnimatePresence>
                            {selectedDay && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    transition={panelTransition}
                                    className={cn(glassCardClass, "overflow-hidden")}
                                >
                                    <div className="h-0.5 bg-gd" />
                                    <CardGlow />
                                    <div className="relative z-10 p-5">
                                        {/* Day header */}
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <div className="text-xs font-black text-gd mb-0.5">Dia Selecionado</div>
                                                <h3 className="font-serif text-lg font-black text-dk dark:text-white">
                                                    {viewYear === today.getFullYear() && viewMonth === today.getMonth() && selectedDay === currentDay
                                                        ? 'Hoje'
                                                        : new Date(viewYear, viewMonth, selectedDay!).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: viewYear !== today.getFullYear() ? 'numeric' : undefined })
                                                    }
                                                </h3>
                                            </div>
                                            <div className={cn(
                                                'w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-black',
                                                getDayStatus(selectedDay) === 'completed' ? 'bg-gd/15 text-gd border border-gd/30'
                                                : getDayStatus(selectedDay) === 'partial' ? 'bg-yellow-400/15 text-yellow-500 border border-yellow-400/30'
                                                : 'bg-black/5 dark:bg-white/8 text-gr border border-black/5 dark:border-white/8'
                                            )}>
                                                {selectedDay}
                                            </div>
                                        </div>

                                        {/* Inner tab bar */}
                                        <div className="flex gap-1 p-1 bg-black/5 dark:bg-white/5 rounded-xl mb-4">
                                            {([
                                                { id: 'diario' as const, label: 'Diário', icon: Book },
                                                { id: 'saude' as const, label: 'Saúde', icon: Heart },
                                                { id: 'treino' as const, label: 'Treino', icon: Dumbbell },
                                                { id: 'refeicoes' as const, label: 'Refeições', icon: Utensils },
                                            ]).map(({ id, label, icon: Icon }) => (
                                                <button
                                                    key={id}
                                                    onClick={() => { playSound('UI'); setDayCardTab(id); }}
                                                    className={cn(
                                                        'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12.5px] font-bold transition-all',
                                                        dayCardTab === id
                                                            ? 'bg-gd text-white shadow-md shadow-gd/20'
                                                            : 'text-gr dark:text-white/40 hover:text-dk dark:hover:text-white'
                                                    )}
                                                >
                                                    <Icon size={11} />
                                                    {label}
                                                </button>
                                            ))}
                                        </div>

                                        <AnimatePresence mode="wait">
                                            {dayCardTab === 'diario' && (
                                                <motion.div key="dc-diario" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22, ease: softOut }}>
                                                    {(() => {
                                                        const dk2 = selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : '';
                                                        const de = state.diary[dk2];
                                                        if (de) {
                                                            const parsedDiary = splitDiaryText(de.text);
                                                            const diaryBody = [
                                                                parsedDiary.body,
                                                                ...parsedDiary.activityLines,
                                                            ].filter(Boolean).join('\n\n');
                                                            return (
                                                            <div className="space-y-3">
                                                                <div className="flex items-center gap-2">
                                                                    {de.mood > 0 && <div className="flex items-center gap-1.5 px-2.5 py-1 bg-black/5 dark:bg-white/5 rounded-full">{moodIcon(de.mood)}<span className="text-xs font-bold text-gr">{['','Muito mal','Mal','Ok','Bem','Ótimo'][de.mood]}</span></div>}
                                                                    {de.tags?.length > 0 && <span className="text-xs text-gr font-bold px-2 py-1 bg-black/5 dark:bg-white/5 rounded-full">{de.tags.length} gratidões</span>}
                                                                    {de.wc > 0 && <span className="text-xs text-gd font-black ml-auto">{de.wc} palavras</span>}
                                                                </div>
                                                                <div className="bg-black/3 dark:bg-white/3 rounded-2xl p-4 border border-black/5 dark:border-white/5 flex flex-col gap-1.5">
                                                                    {diaryBody.split('\n').map((line: string, idx: number) => {
                                                                        const trimmed = line.trim();
                                                                        if (!trimmed) return <div key={idx} className="h-2" />; // preserve empty lines

                                                                        const m1 = trimmed.match(/^\[(.*?):\s*(.*?)(?:\s*\((.*?)\))?\]$/);
                                                                        if (m1) {
                                                                            const category = m1[1];
                                                                            const name = m1[2];
                                                                            const detail = m1[3] || '';
                                                                            const catLower = category.toLowerCase();
                                                                            const nameLower = name.toLowerCase();

                                                                            let IconComp = Dumbbell;
                                                                            let iconColor = 'text-gd';
                                                                            let iconBg = 'bg-gd/10';

                                                                            if (catLower.includes('prática') || nameLower.includes('respira')) {
                                                                                IconComp = Wind;
                                                                                iconColor = 'text-sky-500 dark:text-sky-400';
                                                                                iconBg = 'bg-sky-500/10 dark:bg-sky-400/10';
                                                                            } else if (catLower.includes('mente') || catLower.includes('medita')) {
                                                                                IconComp = Moon;
                                                                                iconColor = 'text-indigo-500 dark:text-indigo-400';
                                                                                iconBg = 'bg-indigo-500/10 dark:bg-indigo-400/10';
                                                                            } else if (nameLower.includes('cardio') || nameLower.includes('corrida') || nameLower.includes('caminhada')) {
                                                                                IconComp = Activity;
                                                                                iconColor = 'text-orange-500 dark:text-orange-400';
                                                                                iconBg = 'bg-orange-500/10 dark:bg-orange-400/10';
                                                                            }

                                                                            return (
                                                                                <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-[#0d1117] border border-black/5 dark:border-white/5 transition-all shadow-sm mt-1 mb-2">
                                                                                    <div className="flex items-center gap-3 min-w-0">
                                                                                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm", iconBg, iconColor)}>
                                                                                            <IconComp size={18} />
                                                                                        </div>
                                                                                        <div className="min-w-0">
                                                                                            <p className={cn("text-[11px] font-black tracking-wider mb-0.5", iconColor)}>{category}</p>
                                                                                            <p className="text-sm font-bold text-dk dark:text-white truncate">{name}</p>
                                                                                        </div>
                                                                                    </div>
                                                                                    {detail && (
                                                                                        <div className="flex items-center justify-center min-w-12 px-2.5 py-1.5 bg-black/5 dark:bg-white/5 text-xs font-bold text-gr rounded-lg whitespace-nowrap ml-3">
                                                                                            {detail}
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            );
                                                                        }

                                                                        return <p key={idx} className="text-[14px] text-dk dark:text-white/90 leading-relaxed">{line}</p>;
                                                                    })}
                                                                    {parsedDiary.gratitude && (
                                                                        <div className="mt-2 flex items-center gap-2 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-3 text-xs font-semibold text-amber-700 dark:text-amber-200">
                                                                            <Heart size={14} />
                                                                            <span>{parsedDiary.gratitude}</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                        }
                                                        if (selectedDay === currentDay) return (
                                                            <div className="flex flex-col items-center gap-3 py-6 rounded-2xl border border-dashed border-gd/20 bg-gd/3">
                                                                <Book size={20} className="text-gd/50" />
                                                                <p className="text-xs text-gr">Nenhum registro hoje.</p>
                                                                <button onClick={() => { playSound('UI'); setActiveTab('diario'); }} className="px-5 py-2 bg-gd text-white rounded-xl text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-2">
                                                                    <Book size={13} /> Ir para o Diário
                                                                </button>
                                                            </div>
                                                        );
                                                        return <p className="text-xs text-gr italic py-6 text-center">Nenhuma entrada para este dia.</p>;
                                                    })()}
                                                </motion.div>
                                            )}
                                            {dayCardTab === 'saude' && (
                                                <motion.div key="dc-saude" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22, ease: softOut }}>
                                                    {(() => {
                                                        const selDateStr = selectedDay ? localDateKey(new Date(viewYear, viewMonth, selectedDay)) : '';
                                                        const selCheckin = state.dailyCheckins?.[selDateStr];
                                                        const selRelKey = selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : '';
                                                        const selDiary = state.diary[selRelKey];
                                                        if (!selCheckin) return <p className="text-xs text-gr italic py-6 text-center">Nenhum check-in de saúde.</p>;
                                                        return (
                                                            <div className="space-y-3">
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    {[
                                                                        { icon: <Scale size={14} />, label: 'Peso', value: selCheckin.weight ? `${selCheckin.weight} kg` : '—', color: 'text-gd' },
                                                                        { icon: <Droplets size={14} />, label: 'Hidratação', value: selCheckin.hydration ? `${selCheckin.hydration} ml` : '—', color: 'text-blue-400' },
                                                                        { icon: <Heart size={14} />, label: 'Humor', value: selCheckin.mood ? `${selCheckin.mood}/5` : '—', color: 'text-pink-400' },
                                                                        { icon: <Activity size={14} />, label: 'Energia', value: selCheckin.energy ? `${selCheckin.energy}/5` : '—', color: 'text-gm' },
                                                                        { icon: <Footprints size={14} />, label: 'Passos', value: selCheckin.steps ? selCheckin.steps.toLocaleString('pt-BR') : '—', color: 'text-emerald-400' },
                                                                    ].map((m, i) => (
                                                                        <div key={i} className="p-3 rounded-2xl bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/5">
                                                                            <div className={cn('flex items-center gap-1.5 mb-1', m.color)}>{m.icon}<span className="text-[11px] font-black tracking-wider">{m.label}</span></div>
                                                                            <p className="text-base font-black text-dk dark:text-white">{m.value}</p>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                                <div className="p-3 rounded-2xl bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/5 flex items-center justify-between">
                                                                    <div className="flex items-center gap-2 text-indigo-400"><Moon size={14} /><span className="text-[11px] font-black tracking-wider">Sono</span></div>
                                                                    {selCheckin.sleepHours
                                                                        ? <span className="text-base font-black text-dk dark:text-white">{selCheckin.sleepHours}h <span className="text-sm text-gr font-bold">({selCheckin.sleepQuality}/5)</span></span>
                                                                        : <button onClick={() => { playSound('UI'); setActiveTab('sono'); }} className="px-3 py-1 bg-indigo-400/10 text-indigo-500 rounded-lg text-xs font-bold">Registrar</button>
                                                                    }
                                                                </div>
                                                                <div className="space-y-2">
                                                                    {[
                                                                        { label: 'Diário preenchido', done: !!selDiary?.text },
                                                                        { label: 'Gratidões registradas', done: !!selDiary?.tags?.length },
                                                                        { label: 'Registro realizado', done: true },
                                                                    ].map((item, idx) => (
                                                                        <div key={idx} className="flex items-center justify-between py-1.5 border-b border-black/5 dark:border-white/5 last:border-0">
                                                                            <span className="text-xs text-gr">{item.label}</span>
                                                                            <div className={cn('w-5 h-5 rounded-full flex items-center justify-center', item.done ? 'bg-gd/15 text-gd' : 'bg-black/5 dark:bg-white/5 text-gr/30')}>
                                                                                <CheckCircle2 size={12} />
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        );
                                                    })()}
                                                </motion.div>
                                            )}
                                            {dayCardTab === 'treino' && (
                                                <motion.div key="dc-treino" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22, ease: softOut }}>
                                                    {(() => {
                                                        const selRelKey = selectedDay ? getRelativeDayKey(viewYear, viewMonth, selectedDay) : '';
                                                        const wk = (state.workouts[selRelKey] || []);
                                                        if (wk.length === 0) return (
                                                            <div className="flex flex-col items-center gap-2 py-6 rounded-2xl border border-dashed border-gd/20 bg-gd/3">
                                                                <Dumbbell size={20} className="text-gd/40" />
                                                                <p className="text-xs text-gr">Nenhum treino registrado.</p>
                                                            </div>
                                                        );
                                                        return (
                                                            <div className="space-y-2">
                                                                <div className="flex items-center justify-between p-3 rounded-2xl bg-gd/8 border border-gd/20">
                                                                    <div className="flex items-center gap-2 text-gd">
                                                                        <Dumbbell size={14} />
                                                                        <span className="text-xs font-black">Sessão de treino</span>
                                                                    </div>
                                                                    <span className="text-xs font-black text-gd">{wk.length} ex.</span>
                                                                </div>
                                                                {wk.slice(0, 4).map((ex: any, idx: number) => {
                                                                    const rawStr = ex.name || ex;
                                                                    let category = '';
                                                                    let name = rawStr;
                                                                    let detail = '';
                                                                    
                                                                    const m1 = rawStr.match(/^\[(.*?):\s*(.*?)(?:\s*\((.*?)\))?\]$/);
                                                                    if (m1) { category = m1[1]; name = m1[2]; detail = m1[3] || ''; }
                                                                    else {
                                                                        const m2 = rawStr.match(/^(.*?)(?:\s*\((.*?)\))?$/);
                                                                        if (m2) { name = m2[1]; detail = m2[2] || ''; }
                                                                    }
                                                                    
                                                                    const catLower = category.toLowerCase();
                                                                    const nameLower = name.toLowerCase();
                                                                    
                                                                    let IconComp = Dumbbell;
                                                                    let iconColor = 'text-gd';
                                                                    let iconBg = 'bg-gd/10';
                                                                    
                                                                    if (catLower.includes('prática') || nameLower.includes('respira')) {
                                                                        IconComp = Wind;
                                                                        iconColor = 'text-sky-500 dark:text-sky-400';
                                                                        iconBg = 'bg-sky-500/10 dark:bg-sky-400/10';
                                                                    } else if (catLower.includes('mente') || catLower.includes('medita')) {
                                                                        IconComp = Moon;
                                                                        iconColor = 'text-indigo-500 dark:text-indigo-400';
                                                                        iconBg = 'bg-indigo-500/10 dark:bg-indigo-400/10';
                                                                    } else if (nameLower.includes('cardio') || nameLower.includes('corrida') || nameLower.includes('caminhada')) {
                                                                        IconComp = Activity;
                                                                        iconColor = 'text-orange-500 dark:text-orange-400';
                                                                        iconBg = 'bg-orange-500/10 dark:bg-orange-400/10';
                                                                    }

                                                                    return (
                                                                        <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/5 transition-all hover:bg-black/5 dark:hover:bg-white/5">
                                                                            <div className="flex items-center gap-3 min-w-0">
                                                                                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm", iconBg, iconColor)}>
                                                                                    <IconComp size={18} />
                                                                                </div>
                                                                                <div className="min-w-0">
                                                                                    {category && <p className={cn("text-[11px] font-black tracking-wider mb-0.5", iconColor)}>{category}</p>}
                                                                                    <p className="text-sm font-bold text-dk dark:text-white truncate">{name}</p>
                                                                                </div>
                                                                            </div>
                                                                            {detail && (
                                                                                <div className="flex items-center justify-center min-w-12 px-2.5 py-1.5 bg-black/5 dark:bg-white/5 text-xs font-bold text-gr rounded-lg whitespace-nowrap ml-3">
                                                                                    {detail}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                })}
                                                                {wk.length > 4 && <p className="text-xs text-gr text-center">+{wk.length - 4} mais</p>}
                                                            </div>
                                                        );
                                                    })()}
                                                </motion.div>
                                            )}
                                            {dayCardTab === 'refeicoes' && (
                                                // Painel do dia também mostra o cardápio daquele dia da semana (M2).
                                                <motion.div key="dc-refeicoes" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22 }}>
                                                    {(() => {
                                                        const weekdayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
                                                        const weekday = selectedDay ? weekdayNames[new Date(viewYear, viewMonth, selectedDay).getDay()] : '';
                                                        const plan = MEAL_PLAN.find(d => d.day === weekday);
                                                        const hidden = new Set(state.hiddenSuggestions?.[weekday] || []);
                                                        const meals = [
                                                            ...(plan?.meals || []).filter(m => !hidden.has(`${m.type}-${m.name}`)).map(m => ({ key: `s-${m.type}-${m.name}`, type: m.type, name: m.name, kcal: m.kcal })),
                                                            ...(state.customMeals?.[weekday] || []).map(m => ({ key: `c-${m.id}`, type: m.type, name: m.name, kcal: m.kcal })),
                                                        ];
                                                        if (!meals.length) return <p className="text-xs text-gr italic py-6 text-center">Nenhuma refeição planejada para {weekday.toLowerCase()}.</p>;
                                                        const total = meals.reduce((sum, m) => sum + (Number(m.kcal) || 0), 0);
                                                        return (
                                                            <div className="space-y-2">
                                                                {meals.map(m => (
                                                                    <div key={m.key} className="flex items-center justify-between gap-3 rounded-xl bg-black/[0.03] px-3 py-2 dark:bg-white/[0.04]">
                                                                        <div className="min-w-0">
                                                                            <p className="text-xs font-bold text-gr dark:text-white/50">{m.type}</p>
                                                                            <p className="truncate text-sm font-semibold text-dk dark:text-white">{m.name}</p>
                                                                        </div>
                                                                        <span className="shrink-0 text-xs font-bold text-gd">{m.kcal} kcal</span>
                                                                    </div>
                                                                ))}
                                                                <div className="flex items-center justify-between pt-1">
                                                                    <span className="text-xs font-bold text-gr">Cardápio de {weekday}: {total} kcal</span>
                                                                    <button onClick={() => { playSound('UI'); setActiveTab('refeicoes'); }} className="text-xs font-bold text-gd">Abrir Refeições</button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })()}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        {!selectedDay && (
                            <div className="flex items-center gap-2 py-3 px-4 rounded-2xl bg-black/3 dark:bg-white/3 border border-dashed border-black/8 dark:border-white/8">
                                <CalendarIcon size={14} className="text-gr/50" />
                                <p className="text-xs text-gr">Toque em um dia para ver os detalhes</p>
                            </div>
                        )}
                    </motion.div>
                )}
                {/* Tab: Lembretes */}
                {calTab === 'lembretes' && (
                    <motion.div
                        key="lembretes"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={pageTransition}
                        className="space-y-4"
                    >
                        <div id="treinos-personalizados-card" className={cn(glassCardClass, "p-5")}>
                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gd opacity-70 rounded-t-3xl" />
                            <CardGlow />
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-xl bg-gd/10 text-gd flex items-center justify-center">
                                            <Clock size={15} />
                                        </div>
                                        <div>
                                            <div className="text-xs font-black text-gd">Agenda</div>
                                            <h3 className="text-sm font-black text-dk dark:text-white">Meus Lembretes</h3>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => { playSound('UI'); openAddReminder(); }}
                                        aria-label="Adicionar lembrete"
                                        className={cn(
                                            "w-9 h-9 rounded-xl transition-all flex items-center justify-center shadow-md",
                                            canAddCustomReminder ? "bg-gd text-white hover:bg-gm shadow-gd/20" : "bg-black/5 dark:bg-white/5 text-gr shadow-none"
                                        )}
                                    >
                                        {canAddCustomReminder ? <Plus size={18} /> : <Lock size={17} />}
                                    </button>
                                </div>

                                {/* ── Sistema ─────────────────────────────── */}
                                <div className="mb-5">
                                    <p className="text-[11px] font-black text-gr/60 mb-2 px-1">Sistema</p>
                                    <div className="space-y-2">
                                        {([
                                            {
                                                id: 'diary',
                                                Icon: Book,
                                                color: 'text-gd',
                                                bg: 'bg-gd/10',
                                                label: 'Diário',
                                                sub: 'Lembrete diário para registro',
                                                active: state.settings.notifications,
                                                onToggle: () => updateSettings({ notifications: !state.settings.notifications }),
                                                ariaLabel: 'Lembrete do diário',
                                            },
                                            {
                                                id: 'hydration',
                                                Icon: Droplets,
                                                color: 'text-sky-500',
                                                bg: 'bg-sky-500/10',
                                                label: 'Hidratação',
                                                sub: 'Beba água a cada 2 horas',
                                                active: !!state.settings.hydrationReminders,
                                                onToggle: () => updateSettings({ hydrationReminders: !state.settings.hydrationReminders }),
                                                ariaLabel: 'Lembrete de hidratação',
                                            },
                                        ]).map((item) => (
                                            <div key={item.id} className="flex items-center justify-between p-3.5 bg-black/3 dark:bg-white/3 rounded-2xl border border-black/5 dark:border-white/5">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', item.bg)}>
                                                        <item.Icon size={18} className={item.color} />
                                                    </div>
                                                    <div>
                                                        <p className={cn('text-sm font-bold', item.active ? 'text-dk dark:text-white' : 'text-gr')}>{item.label}</p>
                                                        <p className="text-xs text-gr font-medium">{item.sub}</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => { playSound('UI'); item.onToggle(); }}
                                                    role="switch"
                                                    aria-label={item.ariaLabel}
                                                    aria-checked={item.active}
                                                    className={cn('w-11 h-6 rounded-full transition-colors relative shrink-0', item.active ? 'bg-gd' : 'bg-black/10 dark:bg-white/10')}
                                                >
                                                    <div className={cn('w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm', item.active ? 'translate-x-6' : 'translate-x-1')} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* ── Suplementos ──────────────────────────── */}
                                {(() => {
                                    const todayStr = localDateKey();
                                    const logs = state.supplementLogs?.[todayStr] || [];
                                    if (logs.length === 0) return null;
                                    return (
                                        <div className="mb-5">
                                            <p className="text-[11px] font-black text-gr/60 mb-2 px-1">Suplementos de Hoje</p>
                                            <div className="space-y-2">
                                                {logs.map((s: any) => (
                                                    <div key={`supp-${s.id}`}
                                                        onClick={() => { playSound('UI'); setActiveTab('saude'); setActiveSubTab('supplements'); }}
                                                        className="cursor-pointer flex items-center justify-between p-3.5 bg-black/3 dark:bg-white/3 rounded-2xl border border-black/5 dark:border-white/5 hover:border-gd/20 transition-all"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-gm/10 rounded-xl flex items-center justify-center text-gm">
                                                                <Pill size={16} />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-bold text-dk dark:text-white">{s.name}</p>
                                                                <p className="text-xs text-gr font-medium">{s.time} · {s.dosage}</p>
                                                            </div>
                                                        </div>
                                                        <div className={cn('flex items-center gap-1.5 text-xs font-black', s.taken ? 'text-gd' : 'text-gr/50')}>
                                                            <div className={cn('w-2 h-2 rounded-full', s.taken ? 'bg-gd' : 'bg-gr/30')} />
                                                            {s.taken ? 'Tomado' : 'Pendente'}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })()}

                                {/* ── Personalizados ───────────────────────── */}
                                <div>
                                    <p className="text-[11px] font-black text-gr/60 mb-2 px-1">Personalizados</p>
                                    <div className="space-y-2">
                                        {state.reminders && state.reminders.length > 0 ? (
                                            state.reminders.map((r) => (
                                                <div key={r.id} className="flex items-center justify-between p-3.5 bg-black/3 dark:bg-white/3 rounded-2xl border border-black/5 dark:border-white/5">
                                                    <div className="flex items-center gap-3">
                                                        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-sm', r.active ? 'bg-gd/10 text-gd' : 'bg-black/5 dark:bg-white/8 text-gr')}>
                                                            {r.time}
                                                        </div>
                                                        <div>
                                                            <p className={cn('text-sm font-bold', r.active ? 'text-dk dark:text-white' : 'text-gr')}>{r.type}</p>
                                                            <p className="text-xs text-gr font-medium">{r.frequency.join(' · ')}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <button onClick={() => { playSound('UI'); handleToggleReminder(r.id, r.active); }}
                                                            aria-label={`${r.active ? 'Desativar' : 'Ativar'} lembrete`}
                                                            aria-checked={r.active}
                                                            role="switch"
                                                            className={cn('w-11 h-6 rounded-full transition-colors relative shrink-0', r.active ? 'bg-gd' : 'bg-black/10 dark:bg-white/10')}
                                                        >
                                                            <div className={cn('w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm', r.active ? 'translate-x-6' : 'translate-x-1')} />
                                                        </button>
                                                        <button onClick={() => { playSound('UI'); deleteReminder(r.id); }}
                                                            aria-label="Remover lembrete"
                                                            className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 py-6 rounded-2xl border border-dashed border-black/8 dark:border-white/8">
                                                <Bell size={18} className="text-gr/30" />
                                                <p className="text-xs text-gr">Nenhum lembrete personalizado.</p>
                                                <button
                                                    onClick={() => { playSound('UI'); openAddReminder(); }}
                                                    className="text-[12.5px] font-black text-gd hover:opacity-70 transition-opacity"
                                                >
                                                    + Adicionar
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Add reminder form */}
                                <AnimatePresence>
                                    {showAddReminder && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={panelTransition}
                                            className="mt-5 pt-5 border-t border-gl/10 space-y-4 p-4 rounded-2xl bg-gm/5 border border-gm/20"
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gm/10 text-gm">
                                                    <Wind size={16} />
                                                </div>
                                                <h4 className="text-sm font-bold text-dk dark:text-white">Novo Lembrete</h4>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-gm tracking-wider ml-1">Horário</label>
                                                    <input type="time" value={newReminder.time}
                                                        aria-label="Horário do lembrete"
                                                        onChange={e => setNewReminder(prev => ({ ...prev, time: e.target.value }))}
                                                        className="w-full p-3 bg-white dark:bg-sb border border-gl/10 rounded-xl outline-none text-sm font-bold focus:border-gd transition-all" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-gm tracking-wider ml-1">Atividade</label>
                                                    <select value={newReminder.type}
                                                        aria-label="Tipo de atividade"
                                                        onChange={e => setNewReminder(prev => ({ ...prev, type: e.target.value }))}
                                                        className="w-full p-3 bg-white dark:bg-sb border border-gl/10 rounded-xl outline-none text-sm font-bold focus:border-gd transition-all">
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
                                                <label className="text-xs font-bold text-gm tracking-wider ml-1">Frequência</label>
                                                <div className="flex flex-wrap gap-2">
                                                    {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                                                        <button key={day} onClick={() => {
                                                            playSound('UI');
                                                            const freq = newReminder.frequency.includes(day)
                                                                ? newReminder.frequency.filter(d => d !== day)
                                                                : [...newReminder.frequency, day];
                                                            setNewReminder(prev => ({ ...prev, frequency: freq }));
                                                        }}
                                                            className={cn("px-3 py-2 rounded-xl text-xs font-bold transition-all border",
                                                                newReminder.frequency.includes(day) ? "bg-gd text-white border-gd shadow-sm" : "bg-cr text-gr border-gl/5 hover:bg-cd"
                                                            )}>
                                                            {day}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            {!canAddCustomReminder && (
                                                <div className="flex items-center gap-2 rounded-xl border border-gd/20 bg-gd/8 px-3 py-2 text-xs font-bold text-gd">
                                                    <Lock size={12} className="shrink-0" />
                                                    Limite gratuito de lembretes personalizados atingido.
                                                </div>
                                            )}
                                            <div className="flex gap-2 pt-1">
                                                <button onClick={() => {
                                                    if (!canAddCustomReminder) {
                                                        playSound('UI');
                                                        openUpgrade('advanced_reminders', 'calendario');
                                                        return;
                                                    }
                                                    playSound('SUCCESS'); addReminder(newReminder); setShowAddReminder(false); setSaveMessage('Lembrete salvo!');
                                                }}
                                                    className="flex-1 bg-gd text-white font-bold py-3 rounded-xl text-xs shadow-md hover:bg-gm transition-all">
                                                    Salvar
                                                </button>
                                                <button onClick={() => { playSound('UI'); setShowAddReminder(false); }}
                                                    className="px-5 bg-cr text-gr font-bold py-3 rounded-xl text-xs border border-gl/10 hover:bg-cd transition-all">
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
                                            transition={panelTransition}
                                            className="mt-4 p-3 bg-gd/10 border border-gd/20 rounded-xl text-center"
                                        >
                                            <p className="text-xs font-bold text-gd">{saveMessage}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </motion.div>
                )}
                {/* Tab: Treinos */}
                {calTab === 'treinos' && (
                    <motion.div
                        key="treinos"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={pageTransition}
                        className="space-y-5"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-gd/10 text-gd flex items-center justify-center">
                                    <Dumbbell size={15} />
                                </div>
                                <div>
                                    <div className="text-xs font-black text-gd">Histórico</div>
                                    <h3 className="text-sm font-black text-dk dark:text-white">Treinos Registrados</h3>
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs font-black text-gr">
                                <Activity size={12} className="text-gd" />
                                {(state.workoutHistory?.length ?? 0)} sessões
                            </div>
                        </div>

                        {/* Weekly summary chips */}
                        {(state.workoutHistory?.length ?? 0) > 0 && (() => {
                            const lastWeek = state.workoutHistory?.filter(s => {
                                const d = new Date(s.date);
                                const now = new Date();
                                return (now.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
                            }) ?? [];
                            const weekVolume = lastWeek.reduce((acc, s) => acc + s.totalVolume, 0);
                            const weekSets = lastWeek.reduce((acc, s) => acc + s.totalSets, 0);
                            return (
                                <div className={cn(glassCardClass, 'relative overflow-hidden p-4')}>
                                    <CardGlow />
                                    <div className="relative z-10">
                                        <p className="text-xs font-black text-gd mb-3 flex items-center gap-1.5">
                                            <Activity size={11} /> Últimos 7 dias
                                        </p>
                                        <div className="grid grid-cols-3 gap-3">
                                            {[
                                                { label: 'Sessões', value: lastWeek.length },
                                                { label: 'Volume', value: weekVolume >= 1000 ? `${(weekVolume/1000).toFixed(1)}t` : `${weekVolume}kg` },
                                                { label: 'Séries', value: weekSets },
                                            ].map((s, i) => (
                                                <div key={i} className="text-center">
                                                    <p className="text-xl font-black text-gd leading-none">{s.value}</p>
                                                    <p className="text-xs text-gr mt-1 font-medium">{s.label}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Full timeline */}
                        <WorkoutTimeline limit={50} />
                    </motion.div>
                )}

                {/* Tab: Resumo */}
                {calTab === 'resumo' && (
                    <motion.div
                        key="resumo"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={pageTransition}
                        className="space-y-4"
                    >
                        {/* Stats grid */}
                        <div className="grid grid-cols-2 gap-3">
                            {stats.map((s, i) => (
                                <div key={i} className={cn(glassCardClass, 'relative overflow-hidden p-4')}>
                                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-gd opacity-50 rounded-t-3xl" />
                                    <CardGlow />
                                    <div className="relative z-10">
                                        <p className="text-xs font-bold text-gr tracking-wider mb-1">{s.label}</p>
                                        <p className="text-2xl font-serif font-black text-gd">{s.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Diary history */}
                        <div className={cn(glassCardClass, "relative overflow-hidden p-5")}>
                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gd opacity-70 rounded-t-3xl" />
                            <CardGlow />
                            <div className="relative z-10">
                                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gd/20 bg-gd/10 text-gd shadow-sm shadow-gd/10">
                                            <BookOpen size={18} />
                                        </div>
                                        <div>
                                            <span className="text-xs font-black text-gd">Histórico de Diário</span>
                                            <p className="mt-1 text-xs font-medium text-gr dark:text-white/55">Registros recentes com humor, energia e gratidões separadas.</p>
                                        </div>
                                    </div>
                                    <div className="inline-flex items-center gap-2 self-start rounded-full border border-gd/15 bg-gd/[0.08] px-3 py-1.5 text-xs font-black text-gd sm:self-auto">
                                        <NotebookPen size={12} />
                                        {filteredEntries.length} registro{filteredEntries.length === 1 ? '' : 's'}
                                    </div>
                                </div>
                                <div className="relative mb-3">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gr/60" size={13} />
                                    <input
                                        className="w-full rounded-2xl border border-black/5 bg-black/[0.035] py-3 pl-9 pr-4 text-sm font-medium text-dk outline-none transition-all focus:border-gd focus:bg-white dark:border-white/8 dark:bg-white/[0.045] dark:text-white dark:focus:bg-white/[0.06]"
                                        placeholder="Buscar no diário..."
                                        aria-label="Buscar no diário"
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
                                    {filteredEntries.length > 0 ? filteredEntries.slice(0, historyLimit).map(([day, entry]) => {
                                        const de = entry as DiaryEntry;
                                        const entryDate = new Date(startDate.getTime() + (Number(day) - 1) * 24 * 60 * 60 * 1000);
                                        const parsed = splitDiaryText(de.text);
                                        const displayText = parsed.body || parsed.gratitude || parsed.activityLines[0] || de.text;
                                        const entryWordCount = de.wc || countDiaryWords(de.text);
                                        const isEntryToday = entryDate.toDateString() === today.toDateString();
                                        
                                        // Parse activity lines for icons
                                        const activities = parsed.activityLines.slice(0, 2);
                                        
                                        return (
                                            <div
                                                key={day}
                                                onClick={() => { playSound('UI'); setViewYear(entryDate.getFullYear()); setViewMonth(entryDate.getMonth()); setSelectedDay(entryDate.getDate()); setCalTab('calendario'); setDayCardTab('diario'); }}
                                                className="group relative overflow-hidden rounded-[24px] border border-black/5 bg-white/80 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-gd/20 hover:shadow-md dark:border-white/8 dark:bg-white/[0.06]"
                                            >
                                                {/* Header with date and delete */}
                                                <div className="mb-3 flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gd/15 bg-gd/10 text-gd">
                                                            {de.mood > 0 ? moodIcon(de.mood) : <Book size={16} />}
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-black text-gd">
                                                                {isEntryToday ? 'Hoje' : entryDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).toUpperCase()}
                                                            </p>
                                                            <div className="mt-1 flex items-center gap-2">
                                                                {de.mood > 0 && (
                                                                    <span className="text-xs font-bold text-gr/70 dark:text-white/50">
                                                                        {['','Muito mal','Mal','Ok','Bem','Ótimo'][de.mood]}
                                                                    </span>
                                                                )}
                                                                {entryWordCount > 0 && (
                                                                    <span className="text-[11px] text-gr/50">• {entryWordCount}p</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={e => { e.stopPropagation(); playSound('UI'); setDiaryToDelete(day); }}
                                                        aria-label="Excluir entrada do diário"
                                                        className="rounded-full p-2 text-gr/40 transition-all hover:bg-red-500/10 hover:text-red-500"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                                
                                                {/* Activity items with icons */}
                                                <div className="space-y-2">
                                                    {activities.length > 0 ? activities.map((activity, idx) => {
                                                        const m = activity.match(/^\[(.*?):\s*(.*?)(?:\s*\((.*?)\))?\]$/);
                                                        if (m) {
                                                            const category = m[1];
                                                            const name = m[2];
                                                            const detail = m[3] || '';
                                                            
                                                            // Determine icon based on category
                                                            let IconComp = Activity;
                                                            let iconColor = 'text-gd';
                                                            let iconBg = 'bg-gd/10';
                                                            let borderColor = 'border-gd/15';
                                                            
                                                            const cat = category.toLowerCase();
                                                            if (cat.includes('respira') || cat.includes('medita')) {
                                                                IconComp = Wind;
                                                                iconColor = 'text-blue-500';
                                                                iconBg = 'bg-blue-500/10';
                                                                borderColor = 'border-blue-500/15';
                                                            } else if (cat.includes('prática') || cat.includes('exerc')) {
                                                                IconComp = Dumbbell;
                                                                iconColor = 'text-emerald-500';
                                                                iconBg = 'bg-emerald-500/10';
                                                                borderColor = 'border-emerald-500/15';
                                                            } else if (cat.includes('reflex') || cat.includes('diário')) {
                                                                IconComp = BookOpen;
                                                                iconColor = 'text-violet-500';
                                                                iconBg = 'bg-violet-500/10';
                                                                borderColor = 'border-violet-500/15';
                                                            }
                                                            
                                                            return (
                                                                <div key={idx} className={`flex items-center gap-3 rounded-xl border ${borderColor} bg-white/50 p-3 dark:bg-white/[0.03]`}>
                                                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
                                                                        <IconComp size={16} className={iconColor} />
                                                                    </div>
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="text-xs font-black tracking-wide text-gr/60">{category}</p>
                                                                        <p className="text-sm font-semibold text-dk dark:text-white/90 truncate">{name}</p>
                                                                    </div>
                                                                    {detail && (
                                                                        <span className="shrink-0 text-xs font-bold text-gr/50 bg-black/5 px-2 py-1 rounded-lg">{detail}</span>
                                                                    )}
                                                                </div>
                                                            );
                                                        }
                                                        return (
                                                            <div key={idx} className="rounded-xl border border-black/5 bg-white/50 p-3 dark:bg-white/[0.03]">
                                                                <p className="text-sm text-dk dark:text-white/80 line-clamp-2">{activity}</p>
                                                            </div>
                                                        );
                                                    }) : (
                                                        <div className="rounded-xl border border-black/5 bg-black/[0.02] p-3 dark:bg-white/[0.03]">
                                                            <p className="text-sm text-dk dark:text-white/80 line-clamp-2">{displayText}</p>
                                                        </div>
                                                    )}
                                                </div>
                                                
                                                {/* Gratitude tag */}
                                                {parsed.gratitude && (
                                                    <div className="mt-2 flex items-center gap-2 text-amber-600 dark:text-amber-400">
                                                        <Heart size={12} className="fill-amber-500/20" />
                                                        <span className="text-xs font-medium truncate">{parsed.gratitude}</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }) : (
                                        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-black/10 py-9 dark:border-white/10">
                                            <BookOpen size={24} className="text-gr/30" />
                                            <p className="text-sm font-semibold text-gr">Nenhuma entrada encontrada.</p>
                                        </div>
                                    )}
                                    {filteredEntries.length > historyLimit && (
                                        <button
                                            type="button"
                                            onClick={() => setHistoryLimit((limit) => limit + 20)}
                                            className="w-full rounded-xl border border-gd/25 py-2.5 text-sm font-bold text-gd hover:bg-gd/10"
                                        >
                                            Mostrar mais ({filteredEntries.length - historyLimit})
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Weekly progress */}
                        <div className={cn(glassCardClass, "p-5 relative overflow-hidden")}>
                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gd opacity-70 rounded-t-3xl" />
                            <CardGlow />
                            <div className="relative z-10">
                                <div className="flex items-center gap-2 mb-4">
                                    <TrendingUp size={14} className="text-gd" />
                                    <span className="text-xs font-black text-gd">Progressão Semanal</span>
                                </div>
                                <div className="space-y-3">
                                    {Array.from({ length: Math.ceil(todayDaysInMonth / 7) }, (_, w) => {
                                        let dn = 0, tot = 0;
                                        for (let d = w * 7 + 1; d <= Math.min(w * 7 + 7, todayDaysInMonth) && d <= currentDay; d++) {
                                            const dd = state.days[getRelativeDayKey(today.getFullYear(), today.getMonth(), d)] as DayData;
                                            if (dd) { tot++; if (dd.completed) dn++; }
                                        }
                                        const pct = tot ? Math.round((dn / tot) * 100) : 0;
                                        return (
                                            <div key={w}>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <span className="text-[12.5px] font-bold text-gr">Semana {w + 1}</span>
                                                    <span className={cn('text-[12.5px] font-black', pct === 100 ? 'text-gd' : 'text-gr/70')}>{tot > 0 ? `${pct}%` : '—'}</span>
                                                </div>
                                                <div className="h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                                                    <div className="h-full bg-gd rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

            </AnimatePresence>

            {/* Diary delete confirm */}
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
                                    <p className="text-xs text-gr dark:text-white/60 leading-relaxed px-4">Esta ação não pode ser desfeita.</p>
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button onClick={() => { playSound('UI'); setDiaryToDelete(null); }}
                                        className="flex-1 px-4 py-3 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gr dark:text-white font-bold text-xs rounded-2xl transition-all">
                                        Cancelar
                                    </button>
                                    <button onClick={() => { playSound('UI'); deleteDiary(diaryToDelete); setDiaryToDelete(null); }}
                                        className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-black text-xs rounded-2xl shadow-lg shadow-red-500/30 transition-all">
                                        Apagar
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
});
