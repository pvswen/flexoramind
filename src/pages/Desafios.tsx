import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { CHALLENGES } from '../constants';
import { cn } from '../lib/utils';
import { Lock, Target, Zap, CheckCircle2 } from 'lucide-react';

export function Desafios() {
  const { state, toggleChallenge, awardXP } = useAppContext();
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
    <div id="desafios-section" className="space-y-6">

      <div className="space-y-4">
        {Object.entries(CHALLENGES).map(([cDay, c]) => {
          const cd = Number(cDay);
          const isDone = state.challenges[cDay];
          const { isDeveloper } = useAppContext();
          const isLocked = cd > currentDay && !isDeveloper;
          
          return (
            <div 
              key={cDay}
              className={cn(
                "rounded-r p-6 relative overflow-hidden transition-all",
                isLocked ? "bg-cd text-gr" : isDone ? "bg-gradient-to-br from-gd to-gm text-white" : "bg-gradient-to-br from-gd to-gm text-white shadow-shl"
              )}
            >
              {!isLocked && !isDone && (
                <div className="absolute top-4 right-4 bg-white/15 text-white text-[10.5px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Zap size={12} /> {c.xp} XP
                </div>
              )}
              <div className={cn("text-[9px] font-bold tracking-[2px] uppercase mb-2 flex items-center gap-1", isLocked ? "text-grl" : "text-gl/90")}>
                {isLocked ? <Lock size={12} /> : <Target size={12} />} DIA {cDay} {isLocked ? '— BLOQUEADO' : isDone ? '— CONCLUÍDO' : '— DISPONÍVEL'}
              </div>
              <h2 className={cn("font-serif text-xl font-bold mb-2 leading-tight", isLocked ? "text-gr" : "text-white")}>
                {isLocked ? 'Desafio bloqueado' : c.title}
              </h2>
              <p className={cn("text-[13px] leading-relaxed mb-4", isLocked ? "text-grl" : "text-white/80")}>
                {isLocked ? `Disponível a partir do dia ${cDay}. Continue sua jornada!` : c.desc}
              </p>
              {!isLocked && (
                <button 
                  disabled={isDone}
                  onClick={() => handleComplete(cDay, c.xp)}
                  className={cn(
                    "px-4.5 py-2.5 rounded-lg font-bold text-[12.5px] transition-all border-2 flex items-center gap-2",
                    isDone ? "bg-white/10 border-white/20 text-white/70 cursor-default" : "bg-white/15 border-white/30 text-white hover:bg-white/25"
                  )}
                >
                  {isDone ? <><CheckCircle2 size={16} /> Concluído</> : c.action}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
