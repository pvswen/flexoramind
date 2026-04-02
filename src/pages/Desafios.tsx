import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { CHALLENGES } from '../constants';
import { cn } from '../lib/utils';
import { Lock, Target, Zap, CheckCircle2, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

export function Desafios() {
  const { state, toggleChallenge, awardXP, isDeveloper } = useAppContext();
  const { playSound } = useSoundContext();

  const today = new Date();
  const startDate = new Date(state.startDate + 'T00:00:00');
  const diffTime = Math.abs(today.getTime() - startDate.getTime());
  const currentDay = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

  const handleComplete = (day: string, xp: number) => {
    if (state.challenges[day]) return;
    playSound('SUCCESS');
    toggleChallenge(day);
    awardXP(xp, `Desafio Dia ${day}`, 'physical');
  };

  return (
    <div id="desafios-section" className="space-y-3">
      {Object.entries(CHALLENGES).map(([cDay, c], index) => {
        const cd = Number(cDay);
        const isDone = state.challenges[cDay];
        const isLocked = cd > currentDay && !isDeveloper;

        return (
          <motion.div
            key={cDay}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            className={cn(
              'relative rounded-2xl overflow-hidden border transition-all duration-300',
              isLocked
                ? 'bg-black/3 dark:bg-white/3 border-black/5 dark:border-white/5 opacity-60'
                : isDone
                ? 'bg-gd/8 dark:bg-gd/10 border-gd/20'
                : 'bg-dk dark:bg-white/5 border-white/10 hover:border-gd/30 hover:shadow-lg hover:shadow-gd/5 group'
            )}
          >
            {/* Top accent line for available */}
            {!isLocked && !isDone && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-gd to-gm" />
            )}
            {/* Done check bar */}
            {isDone && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gd/60" />
            )}

            <div className="p-5 sm:p-6">
              {/* Header row */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'w-7 h-7 rounded-xl flex items-center justify-center shrink-0',
                    isLocked
                      ? 'bg-black/5 dark:bg-white/5 text-gr'
                      : isDone
                      ? 'bg-gd/15 text-gd'
                      : 'bg-gd/15 text-gd'
                  )}>
                    {isLocked ? <Lock size={13} /> : isDone ? <CheckCircle2 size={13} /> : <Target size={13} />}
                  </div>
                  <span className={cn(
                    'text-[9px] font-black uppercase tracking-[2.5px]',
                    isLocked ? 'text-gr/60' : isDone ? 'text-gd/70' : 'text-gd'
                  )}>
                    Dia {cDay} — {isLocked ? 'Bloqueado' : isDone ? 'Concluído' : 'Disponível'}
                  </span>
                </div>

                {!isLocked && !isDone && (
                  <div className="flex items-center gap-1 bg-gm/15 border border-gm/20 px-2.5 py-1 rounded-full shrink-0">
                    <Zap size={10} className="text-gm" />
                    <span className="text-[10px] font-black text-gm">{c.xp} XP</span>
                  </div>
                )}
                {isDone && (
                  <div className="flex items-center gap-1 bg-gd/10 border border-gd/20 px-2.5 py-1 rounded-full shrink-0">
                    <CheckCircle2 size={10} className="text-gd" />
                    <span className="text-[10px] font-black text-gd">{c.xp} XP</span>
                  </div>
                )}
              </div>

              {/* Title */}
              <h2 className={cn(
                'font-serif text-lg font-black mb-1.5 leading-tight',
                isLocked ? 'text-gr/50' : isDone ? 'text-dk dark:text-white/70' : 'text-white'
              )}>
                {isLocked ? 'Desafio bloqueado' : c.title}
              </h2>

              {/* Description */}
              <p className={cn(
                'text-[12px] leading-relaxed',
                isLocked ? 'text-gr/40' : isDone ? 'text-gr dark:text-white/40' : 'text-white/60'
              )}>
                {isLocked ? `Disponível a partir do dia ${cDay}. Continue sua jornada!` : c.desc}
              </p>

              {/* Action */}
              {!isLocked && (
                <div className="mt-4">
                  <button
                    disabled={isDone}
                    onClick={() => handleComplete(cDay, c.xp)}
                    className={cn(
                      'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-[12px] transition-all border',
                      isDone
                        ? 'bg-gd/10 border-gd/20 text-gd/60 cursor-default'
                        : 'bg-gd/15 border-gd/30 text-gd hover:bg-gd/25 hover:border-gd/50 hover:scale-[1.02] active:scale-95 group-hover:shadow-sm'
                    )}
                  >
                    {isDone
                      ? <><CheckCircle2 size={14} /> Concluído</>
                      : <>{c.action} <ChevronRight size={13} /></>}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
