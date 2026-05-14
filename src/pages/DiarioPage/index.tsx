import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3, BookOpen, CheckCircle2, Clock, Heart, Pen, Quote, Sparkles } from 'lucide-react';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition } from '../../lib/motion';
import { CardGlow } from '../../components/CardGlow';
import { PageHero } from '../../components/PageHero';
import { useAppContext } from '../../context/AppContext';
import { DIARY_TAGS, JOURNALING_PROMPTS } from '../../constants';
import { calculateWeeklySummary } from '../../utils/summary';

const A = {
  text: 'text-gd',
  bg: 'bg-gd',
  bgLt: 'bg-gd/10',
  border: 'border-gd/30',
  grad: 'from-gd to-gm',
};

const SL = ({ icon: Icon, label }: { icon: React.ElementType; label: string }) => (
  <div className={`text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2 ${A.text}`}>
    <Icon size={13} /> ✦ {label}
  </div>
);

export const DiarioPage = React.memo(() => {
  const { state, saveDiary, awardXP } = useAppContext();

  const today = new Date();
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  const currentDay = useMemo(() => {
    const s = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.floor((t.getTime() - s.getTime()) / 86400000) + 1;
  }, [today, startDate]);

  const weeklySummary = useMemo(() => calculateWeeklySummary(state, currentDay), [state, currentDay]);

  const [mood, setMood] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [text, setText] = useState('');
  const [textError, setTextError] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [gratitude, setGratitude] = useState(['', '', '']);
  const [gratitudeError, setGratitudeError] = useState('');
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const moodHistory = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = currentDay - 6 + i;
      const entry = d > 0 ? state.diary[String(d)] : null;
      const dayDate = new Date(startDate);
      dayDate.setDate(dayDate.getDate() + (d - 1));
      return {
        label: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][dayDate.getDay()],
        mood: (entry as any)?.mood ?? 0,
      };
    });
  }, [state.diary, currentDay, startDate]);

  const diaryHistory = useMemo(() => {
    return Object.entries(state.diary)
      .filter(([, e]: any) => e?.text)
      .sort(([a], [b]) => Number(b) - Number(a))
      .slice(0, 12)
      .map(([day, e]: any) => ({
        day: Number(day),
        text: e.text as string,
        mood: e.mood as number,
        tags: (e.tags || []) as string[],
      }));
  }, [state.diary]);

  const handleSaveDiary = () => {
    if (!text.trim()) {
      setTextError('Por favor, escreva algo no diário.');
      return;
    }
    setTextError('');
    const wc = text.trim().split(/\s+/).length;
    const dayKey = String(currentDay);
    const isNew = !state.diary[dayKey];
    saveDiary(dayKey, { text, mood, energy, tags, wc, ts: Date.now() });
    if (isNew) awardXP(20, 'Entrada no diário', 'mental');
    setText('');
    setMood(0);
    setEnergy(0);
    setTags([]);
  };

  const handleSaveGratitude = () => {
    if (gratitude.some((g) => !g.trim())) {
      setGratitudeError('Preencha todos os campos.');
      return;
    }
    setGratitudeError('');
    const ex = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
    const gt = gratitude.map((g) => `[Gratidão: ${g.trim()}]`).join('\n');
    saveDiary(currentDay, { ...ex, text: ex.text ? `${ex.text}\n\n${gt}` : gt, ts: Date.now() });
    awardXP(15, 'Registro de gratidão', 'mental');
    setGratitude(['', '', '']);
  };

  const wordsDraft = text.trim() ? text.trim().split(/\s+/).length : 0;
  const moodAverage = (() => {
    const values = moodHistory.map((item) => item.mood).filter(Boolean);
    if (!values.length) return '--';
    return `${(values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1)}/5`;
  })();
  const gratitudeProgress = `${gratitude.filter((item) => item.trim()).length}/3`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack overflow-x-hidden"
    >
      <PageHero
        eyebrow="Diário emocional"
        title="Registro de reflexão"
        description="Organize pensamentos, humor e gratidão em um painel mais direto, mantendo o histórico da sua jornada mental."
        icon={BookOpen}
        metrics={[
          { icon: Pen, label: 'Rascunho', value: wordsDraft, helper: 'palavras agora' },
          { icon: BarChart3, label: 'Humor 7d', value: moodAverage, helper: 'média registrada' },
          { icon: Heart, label: 'Gratidão', value: gratitudeProgress, helper: 'itens preenchidos' },
          { icon: Clock, label: 'Histórico', value: diaryHistory.length, helper: 'entradas recentes' },
        ]}
      />

      <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={BookOpen} label="Diário Emocional" />
          <p className="text-xs text-gr dark:text-white/60">
            Registre seu dia com mais profundidade. Seus dados continuam valendo XP mental e histórico da jornada.
          </p>
        </div>
      </div>

      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${A.grad}`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={BarChart3} label="Humor da Semana" />
          <div className="flex items-end justify-between gap-1.5 h-24 mb-2">
            {moodHistory.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="flex-1 w-full flex items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: d.mood > 0 ? `${(d.mood / 5) * 100}%` : '4px' }}
                    transition={{ delay: i * 0.04, duration: 0.4 }}
                    className={cn('w-full rounded-t-lg', d.mood > 0 ? 'bg-linear-to-t from-gd to-gm' : 'bg-black/8 dark:bg-white/8 rounded-lg')}
                  />
                </div>
                <span className="text-[9px] font-black text-gr dark:text-white/40">{d.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/8 grid grid-cols-3 gap-2 text-center">
            <div>
              <div className={`text-lg font-black ${A.text}`}>{weeklySummary.workoutsDone}</div>
              <div className="text-[9px] text-gr dark:text-white/40 uppercase tracking-wider">Treinos</div>
            </div>
            <div>
              <div className={`text-lg font-black ${A.text}`}>{weeklySummary.completedTasks}</div>
              <div className="text-[9px] text-gr dark:text-white/40 uppercase tracking-wider">Tarefas</div>
            </div>
            <div>
              <div className={`text-lg font-black ${A.text}`}>{weeklySummary.avgHydration > 0 ? `${weeklySummary.avgHydration}ml` : '—'}</div>
              <div className="text-[9px] text-gr dark:text-white/40 uppercase tracking-wider">Hidrat. média</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">
        <div className={cn(glassCardClass, 'relative overflow-hidden p-5 flex flex-col')}>
          <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
          <CardGlow />
          <div className="relative z-10 flex flex-col flex-1">
            <SL icon={Pen} label="Diário de Reflexão" />
            <div className="flex items-center gap-2 mb-3">
              <button
                onClick={() => setCurrentPrompt(JOURNALING_PROMPTS[Math.floor(Math.random() * JOURNALING_PROMPTS.length)])}
                className={`text-[10px] font-black ${A.text} hover:opacity-70 uppercase tracking-wider text-left transition-opacity`}
              >
                ✦ Gerar sugestão
              </button>
              <div className="ml-auto flex items-center gap-1 text-[10px] text-gr dark:text-white/40">
                <Sparkles size={11} /> Dia {currentDay}
              </div>
            </div>
            {currentPrompt && (
              <div className={`text-xs italic text-gr dark:text-white/60 mb-3 ${A.bgLt} p-3 rounded-xl border ${A.border} flex gap-2`}>
                <Quote size={12} className={`${A.text} shrink-0 mt-0.5`} />
                <span>{currentPrompt}</span>
              </div>
            )}
            <textarea
              className={cn('w-full min-h-[170px] flex-1 p-4 border-2 rounded-2xl font-sans text-sm text-dk dark:text-white bg-black/3 dark:bg-white/3 focus:border-gd outline-none transition-all resize-none', textError ? 'border-red-500' : 'border-black/5 dark:border-white/8')}
              placeholder="Como foi seu dia? O que está em sua mente?"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (textError) setTextError('');
              }}
            />
            {textError && <p className="text-red-500 text-[10px] mt-1 font-bold">{textError}</p>}
            <div className="mt-4">
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-gr dark:text-white/40 mb-2">Energia do momento</p>
              <div className="flex gap-1.5 mb-4">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button
                    key={v}
                    onClick={() => setEnergy(v)}
                    aria-label={`Definir energia em ${v}`}
                    title={`Energia ${v}`}
                    className={cn('flex-1 h-2.5 rounded-full transition-all', v <= energy ? 'bg-gm shadow-sm shadow-gm/30' : 'bg-black/8 dark:bg-white/8')}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DIARY_TAGS.map((tag) => (
                <button
                  key={tag.label}
                  onClick={() => setTags((p) => (p.includes(tag.label) ? p.filter((t) => t !== tag.label) : [...p, tag.label]))}
                  className={cn('px-2.5 py-1 rounded-full text-[9px] font-black border flex items-center gap-1 transition-all', tags.includes(tag.label) ? 'bg-gd border-gd text-white' : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60')}
                >
                  {tag.icon} {tag.label}
                </button>
              ))}
            </div>
            <button onClick={handleSaveDiary} className="w-full mt-4 py-3.5 bg-gd text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-gd/25 hover:opacity-90 active:scale-[0.98] transition-all">
              <CheckCircle2 size={16} /> Salvar Diário
            </button>
          </div>
        </div>

        <div className={cn(glassCardClass, 'relative overflow-hidden p-5 flex flex-col')}>
          <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
          <CardGlow />
          <div className="relative z-10 flex flex-col flex-1">
            <SL icon={Heart} label="Gratidão" />
            <div className="space-y-2.5 flex-1">
              {gratitude.map((g, i) => (
                <input
                  key={i}
                  value={g}
                  onChange={(e) => {
                    const ng = [...gratitude];
                    ng[i] = e.target.value;
                    setGratitude(ng);
                    if (gratitudeError) setGratitudeError('');
                  }}
                  placeholder={`Gratidão ${i + 1}...`}
                  className={cn('w-full p-3.5 rounded-xl bg-black/3 dark:bg-white/3 border text-xs dark:text-white outline-none focus:border-gd transition-all', gratitudeError && !g.trim() ? 'border-red-500' : 'border-black/5 dark:border-white/8')}
                />
              ))}
              {gratitudeError && <p className="text-red-500 text-[10px] font-bold">{gratitudeError}</p>}
            </div>
            <button onClick={handleSaveGratitude} className="w-full mt-4 py-3.5 bg-gd text-white rounded-2xl font-black shadow-lg shadow-gd/25 hover:opacity-90 active:scale-[0.98] transition-all text-sm">
              Salvar Gratidões
            </button>
          </div>
        </div>
      </div>

      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-40`} />
        <CardGlow />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <SL icon={Clock} label="Entradas Recentes" />
            {diaryHistory.length > 0 && (
              <button onClick={() => setShowHistory((p) => !p)} className={`text-[10px] font-black ${A.text} hover:opacity-70 transition-opacity`}>
                {showHistory ? 'Ocultar' : 'Ver tudo'}
              </button>
            )}
          </div>
          {diaryHistory.length === 0 ? (
            <div className="flex flex-col items-center py-8 gap-3 text-center">
              <Pen size={28} className="text-gr/30" />
              <p className="text-sm text-gr dark:text-white/40">Nenhuma entrada ainda.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {(showHistory ? diaryHistory : diaryHistory.slice(0, 4)).map((entry) => (
                <div key={entry.day} className="flex gap-3 p-3.5 rounded-2xl border border-black/5 dark:border-white/8 bg-black/2 dark:bg-white/2">
                  <div className={`shrink-0 w-9 h-9 rounded-xl ${A.bgLt} ${A.text} flex items-center justify-center font-black text-sm`}>
                    {entry.mood > 0 ? ['', '😞', '😐', '🙂', '😄', '🤩'][entry.mood] : <Pen size={14} />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-black text-gr dark:text-white/40">Dia {entry.day}</span>
                    </div>
                    <p className="text-xs text-dk dark:text-white/80 leading-relaxed line-clamp-2">
                      {entry.text.replace(/\[.*?\]/g, '').trim().slice(0, 150)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});
