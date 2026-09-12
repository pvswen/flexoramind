import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { CHALLENGES, BADGES } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { Lock, Target, Zap, CheckCircle2, ChevronRight, Award, Flame, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { triggerHaptic } from '../utils/haptic';
import { PageHero } from '../components/PageHero';
import { CardGlow } from '../components/CardGlow';

// Badge to unlock per challenge day
const CHALLENGE_BADGE_MAP: Record<string, string> = {
  '7':  'water_king',
  '14': 'iron_will',
  '21': 'cerebro_ativo',
  '28': 'yoga_flow',
};

// Timeline milestone days
const MILESTONE_DAYS = ['7', '14', '21', '28'] as const;

export function Desafios() {
  const { state, toggleChallenge, awardXP, isDeveloper, unlockBadge } = useAppContext();
  const { playSound } = useSoundContext();
  const [showBadges, setShowBadges] = useState(false);

  const today = new Date();
  const startDate = new Date(state.startDate + 'T00:00:00');
  const diffTime = Math.abs(today.getTime() - startDate.getTime());
  const currentDay = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

  const completedCount = Object.values(state.challenges || {}).filter(Boolean).length;
  const totalChallenges = Object.keys(CHALLENGES).length;

  const earnedBadges = (state.customization?.unlockedBadges || [])
    .map(id => BADGES.find(b => b.id === id))
    .filter(Boolean) as typeof BADGES;

  const handleComplete = (day: string, xp: number) => {
    if (state.challenges[day]) return;
    triggerHaptic('success');
    playSound('SUCCESS');
    toggleChallenge(day);
    awardXP(xp, `Desafio Dia ${day}`, 'physical');
    // Unlock corresponding badge
    const badgeId = CHALLENGE_BADGE_MAP[day];
    if (badgeId) unlockBadge(badgeId);
  };

  return (
    <div id="desafios-section" className="space-y-4">

      {/* PageHero */}
      <PageHero
        eyebrow="Desafios"
        title="Jornada de 28 dias"
        description="Complete os desafios progressivos e desbloqueie badges exclusivos. Cada marco é uma vitória."
        icon={Trophy}
        metrics={[
          { icon: Target, label: 'Completos', value: completedCount, helper: `de ${totalChallenges}` },
          { icon: Flame, label: 'Dia atual', value: Math.min(currentDay, 28), helper: 'na jornada' },
          { icon: Award, label: 'Badges', value: earnedBadges.length, helper: 'conquistados' },
        ]}
      />

      {/* Timeline de marcos */}
      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <CardGlow />
        <div className="relative z-10">
          <p className="text-[10px] font-black uppercase tracking-[2px] text-gr dark:text-white/50 mb-4">Linha do tempo</p>
          <div className="flex items-center gap-0">
            {MILESTONE_DAYS.map((mDay, idx) => {
              const isDone = Boolean(state.challenges[mDay]);
              const isReachable = currentDay >= Number(mDay) || isDeveloper;
              const isActive = !isDone && isReachable;
              const badge = CHALLENGE_BADGE_MAP[mDay] ? BADGES.find(b => b.id === CHALLENGE_BADGE_MAP[mDay]) : null;
              return (
                <div key={mDay} className="flex-1 flex flex-col items-center relative">
                  {/* connector line */}
                  {idx < MILESTONE_DAYS.length - 1 && (
                    <div className={cn(
                      'absolute top-[18px] left-1/2 w-full h-0.5 transition-all',
                      isDone ? 'bg-gd/60' : 'bg-black/10 dark:bg-white/10'
                    )} />
                  )}
                  {/* dot */}
                  <div className={cn(
                    'w-9 h-9 rounded-full border-2 flex items-center justify-center text-[11px] font-black z-10 transition-all',
                    isDone
                      ? 'bg-gd border-gd text-white shadow-md shadow-gd/30'
                      : isActive
                        ? 'bg-gd/10 border-gd/50 text-gd animate-pulse'
                        : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gr/50'
                  )}>
                    {isDone ? <CheckCircle2 size={16} /> : mDay}
                  </div>
                  {/* label + badge preview */}
                  <p className={cn('text-[9px] font-bold mt-1.5 text-center', isDone ? 'text-gd' : 'text-gr/60')}>
                    Dia {mDay}
                  </p>
                  {badge && (
                    <div className={cn('w-5 h-5 mt-0.5 transition-all', isDone ? 'opacity-100' : 'opacity-25 grayscale')}>
                      {badge.icon(isDone ? '#2EC4B6' : '#888')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Badge "Desafio ativo" quando entre dia 1 e 7 */}
      {currentDay < 7 && !state.challenges['7'] && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-gd/25 bg-gd/8"
        >
          <div className="w-8 h-8 rounded-xl bg-gd/15 flex items-center justify-center text-gd flex-shrink-0">
            <Flame size={16} />
          </div>
          <div>
            <p className="text-xs font-black text-gd">Desafio ativo!</p>
            <p className="text-[10px] text-gr dark:text-white/55">
              Faltam <strong className="text-gd">{7 - currentDay}</strong> dia{7 - currentDay !== 1 ? 's' : ''} para o primeiro marco
            </p>
          </div>
        </motion.div>
      )}

      {/* Badges earned panel */}
      {earnedBadges.length > 0 && (
        <div className="space-y-2">
          <button
            onClick={() => setShowBadges(v => !v)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[2.5px] text-gd w-full select-none active:scale-95 transition-transform"
          >
            <Award size={14} />
            <span>Badges Conquistados ({earnedBadges.length})</span>
            <ChevronRight size={13} className={cn('ml-auto transition-transform', showBadges && 'rotate-90')} />
          </button>
          <AnimatePresence>
            {showBadges && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-1 pb-2">
                  {earnedBadges.map(badge => (
                    <div
                      key={badge.id}
                      className="flex flex-col items-center gap-2 p-3 rounded-2xl border border-gd/15 bg-gd/5"
                    >
                      <div className="w-10 h-10 text-[#2EC4B6]">
                        {badge.icon('#2EC4B6')}
                      </div>
                      <p className="text-[9px] font-black text-center text-dk dark:text-white leading-tight">{badge.name}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Challenge list */}
      {Object.entries(CHALLENGES).map(([cDay, c], index) => {
        const cd = Number(cDay);
        const isDone = state.challenges[cDay];
        const isLocked = cd > currentDay && !isDeveloper;
        const badgeId = CHALLENGE_BADGE_MAP[cDay];
        const badge = badgeId ? BADGES.find(b => b.id === badgeId) : null;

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
            {!isLocked && !isDone && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-gd to-gm" />
            )}
            {isDone && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gd/60" />
            )}

            <div className="p-5 sm:p-6">
              {/* Header row */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'w-7 h-7 rounded-xl flex items-center justify-center shrink-0',
                    isLocked ? 'bg-black/5 dark:bg-white/5 text-gr' : 'bg-gd/15 text-gd'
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

                <div className="flex items-center gap-2">
                  {/* Badge preview */}
                  {badge && (
                    <div
                      title={badge.name}
                      className={cn(
                        'w-7 h-7 rounded-xl p-1.5 border transition-all',
                        isDone
                          ? 'border-gd/30 bg-gd/10 text-[#2EC4B6]'
                          : 'border-white/10 bg-black/5 dark:bg-white/5 text-gr/40 grayscale'
                      )}
                    >
                      {badge.icon(isDone ? '#2EC4B6' : '#666')}
                    </div>
                  )}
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

              {/* Badge reward hint */}
              {!isLocked && !isDone && badge && (
                <p className="text-[9px] text-gd/60 mt-2 flex items-center gap-1">
                  <Award size={9} />
                  Recompensa: badge <strong className="text-gd">{badge.name}</strong>
                </p>
              )}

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
